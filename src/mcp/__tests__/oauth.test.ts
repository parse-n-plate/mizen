import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { GET as metadataRoute } from "@/app/.well-known/oauth-protected-resource/[[...resource]]/route";
import { handleMcpHttpRequest, type McpHttpOAuth } from "../http";
import { importLibrary } from "../library";
import {
  callerFromClaims,
  createOAuthVerifier,
  protectedResourceMetadata,
  readOAuthSettings,
  type OAuthSettings,
} from "../oauth";
import { RecipeStore } from "../store";
import { addUser, openPglite, type PgliteDb } from "../testing/pglite";
import { SAMPLE_IDS, SAMPLE_LIBRARY } from "../testing/sample-library";

const ENV = {
  MIZEN_MCP_OAUTH: "1",
  MIZEN_APP_URL: "https://recipes.example.com/",
  NEXT_PUBLIC_SUPABASE_URL: "https://ref.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
};
const settings = readOAuthSettings(ENV) as OAuthSettings;
const MCP_URL = "https://recipes.example.com/api/mcp";
const STATIC_TOKEN = "s".repeat(40);

// A signing key standing in for the Supabase project's, and one an attacker might make.
function makeKey(kid: string) {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid, alg: "ES256", use: "sig" };
  return { privateKey, jwk, kid };
}
const projectKey = makeKey("project-key");
const attackerKey = makeKey("attacker-key");

const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

function makeToken(
  claims: Record<string, unknown>,
  key: { privateKey: KeyObject; kid: string } = projectKey,
  header: Record<string, unknown> = {}
) {
  const body = `${b64({ alg: "ES256", typ: "JWT", kid: key.kid, ...header })}.${b64(claims)}`;
  const signature = sign("sha256", Buffer.from(body), {
    key: key.privateKey,
    dsaEncoding: "ieee-p1363",
  });
  return `${body}.${signature.toString("base64url")}`;
}

const now = () => Math.floor(Date.now() / 1000);
let cookId: string;
let friendId: string;

/** Claims shaped like the access tokens Supabase's OAuth server issues. */
const claimsFor = (userId: string, extra: Record<string, unknown> = {}) => ({
  iss: "https://ref.supabase.co/auth/v1",
  sub: userId,
  aud: "authenticated",
  role: "authenticated",
  client_id: "9a8b7c6d-assistant",
  iat: now() - 10,
  exp: now() + 3600,
  ...extra,
});

// Stands in for the Supabase project: it publishes the project's signing key, and refuses to
// vouch for any token it is asked about directly (which is what Supabase does with a token that
// is unsigned or signed with a key it does not know).
const supabaseCalls: string[] = [];
const fakeSupabase: typeof fetch = async (input) => {
  const url = String(input instanceof Request ? input.url : input);
  supabaseCalls.push(new URL(url).pathname);
  if (url.endsWith("/auth/v1/.well-known/jwks.json")) {
    return Response.json({ keys: [projectKey.jwk] });
  }
  return Response.json({ code: 403, error_code: "bad_jwt", msg: "invalid JWT" }, { status: 403 });
};

const verify = createOAuthVerifier(settings, {
  supabaseUrl: ENV.NEXT_PUBLIC_SUPABASE_URL,
  anonKey: ENV.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  fetch: fakeSupabase,
});

let db: PgliteDb;
const getLibrary = vi.fn(async () => ({ store: new RecipeStore(db, cookId) }));
const getLibraryForUser = vi.fn(async (userId: string) => ({ store: new RecipeStore(db, userId) }));
const oauth = (): McpHttpOAuth => ({
  metadataUrl: settings.metadataUrl,
  verify,
  getLibraryForUser,
});

function post(token: string | null, body: unknown, options: { staticToken?: string } = {}) {
  return handleMcpHttpRequest(
    new Request(MCP_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    }),
    { token: options.staticToken, getLibrary, oauth: oauth() }
  );
}

const call = (name: string, args: Record<string, unknown>) => ({
  jsonrpc: "2.0",
  id: 1,
  method: "tools/call",
  params: { name, arguments: args },
});
const listAll = call("search_recipes", { query: "", limit: 50 });

async function titles(response: Response): Promise<string[]> {
  const payload = await response.json();
  return payload.result.structuredContent.recipes.map((r: { title: string }) => r.title).sort();
}

beforeAll(async () => {
  db = await openPglite();
  cookId = await addUser(db, "cook@example.com");
  friendId = await addUser(db, "friend@example.com");
  await importLibrary(new RecipeStore(db, cookId), SAMPLE_LIBRARY, { dryRun: false });
  await new RecipeStore(db, friendId).create({
    title: "Friend's Secret Soup",
    ingredients: [
      { groupName: "Main", ingredients: [{ amount: "1", units: "", ingredient: "leek" }] },
    ],
    instructions: [{ title: "", detail: "Simmer." }],
  });
}, 30_000);

afterAll(() => db.close());

describe("OAuth settings", () => {
  it("builds the addresses assistants need", () => {
    expect(settings).toEqual({
      resourceUrl: MCP_URL,
      metadataUrl: "https://recipes.example.com/.well-known/oauth-protected-resource/api/mcp",
      issuer: "https://ref.supabase.co/auth/v1",
    });
    expect(protectedResourceMetadata(settings)).toMatchObject({
      resource: MCP_URL,
      authorization_servers: ["https://ref.supabase.co/auth/v1"],
      bearer_methods_supported: ["header"],
    });
  });

  it.each([
    ["the switch is missing", { ...ENV, MIZEN_MCP_OAUTH: undefined }],
    ["the switch is off", { ...ENV, MIZEN_MCP_OAUTH: "0" }],
    ["the app address is missing", { ...ENV, MIZEN_APP_URL: undefined }],
    ["the app address is not a web address", { ...ENV, MIZEN_APP_URL: "recipes.example.com" }],
    ["Supabase is not configured", { ...ENV, NEXT_PUBLIC_SUPABASE_URL: undefined }],
    ["the Supabase key is missing", { ...ENV, NEXT_PUBLIC_SUPABASE_ANON_KEY: "" }],
  ])("stays off when %s", (_label, env) => {
    expect(readOAuthSettings(env)).toHaveProperty("off");
  });
});

describe("sign-in details route", () => {
  const get = (resource?: string[]) =>
    metadataRoute(new Request("https://recipes.example.com/.well-known/oauth-protected-resource"), {
      params: Promise.resolve({ resource }),
    });

  it("is served at both paths assistants look in, readable from a browser", async () => {
    vi.stubEnv("MIZEN_MCP_OAUTH", "1");
    vi.stubEnv("MIZEN_APP_URL", ENV.MIZEN_APP_URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", ENV.NEXT_PUBLIC_SUPABASE_URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", ENV.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    for (const resource of [undefined, ["api", "mcp"]]) {
      const response = await get(resource);
      expect(response.status).toBe(200);
      expect(response.headers.get("access-control-allow-origin")).toBe("*");
      expect(await response.json()).toMatchObject({
        resource: MCP_URL,
        authorization_servers: ["https://ref.supabase.co/auth/v1"],
      });
    }
    expect((await get(["api", "other"])).status).toBe(404);
    vi.unstubAllEnvs();
  });

  it("is not served when OAuth is off", async () => {
    vi.stubEnv("MIZEN_MCP_OAUTH", "");
    expect((await get(["api", "mcp"])).status).toBe(404);
    vi.unstubAllEnvs();
  });
});

describe("checking a token", () => {
  it("accepts a token issued to an approved assistant", async () => {
    expect(await verify(makeToken(claimsFor(cookId)))).toEqual({
      userId: cookId,
      clientId: "9a8b7c6d-assistant",
    });
    expect(await verify(makeToken(claimsFor(cookId, { aud: [MCP_URL] })))).not.toBeNull();
  });

  it.each([
    ["signed by someone else's key", () => makeToken(claimsFor(cookId), attackerKey)],
    [
      "signed by someone else's key but naming the project's key",
      () =>
        makeToken(claimsFor(cookId), { privateKey: attackerKey.privateKey, kid: "project-key" }),
    ],
    ["expired", () => makeToken(claimsFor(cookId, { exp: now() - 60 }))],
    ["unsigned (alg none)", () => `${b64({ alg: "none", typ: "JWT" })}.${b64(claimsFor(cookId))}.`],
    [
      "with its claims changed after signing",
      () => {
        const [header, , signature] = makeToken(claimsFor(friendId)).split(".");
        return `${header}.${b64(claimsFor(cookId))}.${signature}`;
      },
    ],
    [
      "from another issuer",
      () => makeToken(claimsFor(cookId, { iss: "https://evil.example/auth/v1" })),
    ],
    [
      "from another Supabase project",
      () => makeToken(claimsFor(cookId, { iss: "https://other.supabase.co/auth/v1" })),
    ],
    [
      "an ordinary app session (no client_id)",
      () => makeToken(claimsFor(cookId, { client_id: undefined })),
    ],
    [
      "for another audience",
      () => makeToken(claimsFor(cookId, { aud: "https://other.example/api" })),
    ],
    ["an anonymous sign-in", () => makeToken(claimsFor(cookId, { is_anonymous: true }))],
    ["a service role token", () => makeToken(claimsFor(cookId, { role: "service_role" }))],
    ["without a user", () => makeToken(claimsFor(cookId, { sub: undefined }))],
    ["with a user that is not an ID", () => makeToken(claimsFor("' or 1=1 --"))],
    ["not a token at all", () => "hello"],
    ["empty", () => ""],
  ])("rejects a token %s", async (_label, token) => {
    expect(await verify(token())).toBeNull();
  });

  it("checks signatures against the project's published keys, without asking about each token", async () => {
    supabaseCalls.length = 0;
    for (let n = 0; n < 3; n++) await verify(makeToken(claimsFor(cookId)));
    expect(supabaseCalls.filter((path) => path.endsWith("/user"))).toEqual([]);
    expect(supabaseCalls.filter((path) => path.endsWith("jwks.json")).length).toBeLessThanOrEqual(
      1
    );
  });

  it("reads claims strictly", () => {
    expect(callerFromClaims(null, settings)).toBeNull();
    expect(callerFromClaims({}, settings)).toBeNull();
    expect(callerFromClaims(claimsFor(cookId, { client_id: "" }), settings)).toBeNull();
  });
});

describe("remote access with OAuth sign-in", () => {
  it("tells an assistant with no token where to sign in", async () => {
    getLibrary.mockClear();
    getLibraryForUser.mockClear();
    const response = await post(null, listAll);
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toBe(
      `Bearer realm="mizen-mcp", resource_metadata="${settings.metadataUrl}"`
    );
    expect(getLibrary).not.toHaveBeenCalled();
    expect(getLibraryForUser).not.toHaveBeenCalled();
  });

  it("rejects a bad token before opening any library", async () => {
    getLibrary.mockClear();
    getLibraryForUser.mockClear();
    for (const token of [makeToken(claimsFor(cookId), attackerKey), "x".repeat(40)]) {
      const response = await post(token, listAll, { staticToken: STATIC_TOKEN });
      expect(response.status).toBe(401);
      expect(await response.text()).not.toContain("Chickpea");
    }
    expect(getLibrary).not.toHaveBeenCalled();
    expect(getLibraryForUser).not.toHaveBeenCalled();
  });

  it("gives each signed-in person their own library and nobody else's", async () => {
    const mine = await titles(await post(makeToken(claimsFor(cookId)), listAll));
    const theirs = await titles(await post(makeToken(claimsFor(friendId)), listAll));
    expect(mine).toHaveLength(4);
    expect(mine).not.toContain("Friend's Secret Soup");
    expect(theirs).toEqual(["Friend's Secret Soup"]);
  });

  it("does not let one person read or edit another person's recipe by ID", async () => {
    const friendToken = makeToken(claimsFor(friendId));
    const read = await (
      await post(friendToken, call("get_recipe", { recipe_id: SAMPLE_IDS.stew }))
    ).json();
    expect(read.result.isError).toBe(true);
    expect(read.result.content[0].text).toContain("not_found");

    const edit = await (
      await post(
        friendToken,
        call("update_recipe", {
          recipe_id: SAMPLE_IDS.stew,
          expected_revision: 1,
          changes: { title: "Taken over" },
        })
      )
    ).json();
    expect(edit.result.isError).toBe(true);
    expect((await new RecipeStore(db, cookId).get(SAMPLE_IDS.stew))?.recipe.title).toBe(
      "Smoky Chickpea Stew"
    );
  });

  it("a real MCP client can create and edit with a signed-in token", async () => {
    const client = new Client({ name: "assistant", version: "1.0.0" });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(MCP_URL), {
        fetch: async (input, init) =>
          handleMcpHttpRequest(new Request(input as string | URL, init), {
            token: undefined,
            getLibrary,
            oauth: oauth(),
          }),
        requestInit: { headers: { authorization: `Bearer ${makeToken(claimsFor(friendId))}` } },
      })
    );
    const created = (
      await client.callTool({
        name: "create_recipe",
        arguments: {
          title: "Friend's Toast",
          ingredients: [{ ingredient: "bread" }],
          steps: ["Toast it."],
        },
      })
    ).structuredContent as { id: string; revision: number };
    const edited = await client.callTool({
      name: "update_recipe",
      arguments: { recipe_id: created.id, expected_revision: 1, changes: { servings: 2 } },
    });
    expect(edited.structuredContent).toMatchObject({ revision: 2, servings: 2 });
    await client.close();

    expect((await new RecipeStore(db, friendId).get(created.id))?.recipe.title).toBe(
      "Friend's Toast"
    );
    expect(await new RecipeStore(db, cookId).get(created.id)).toBeNull();
  });

  it("keeps the access token working alongside sign-in", async () => {
    const response = await post(STATIC_TOKEN, listAll, { staticToken: STATIC_TOKEN });
    expect(await titles(response)).toHaveLength(4);
  });

  it("works with sign-in only, when no access token is configured", async () => {
    expect((await post(makeToken(claimsFor(cookId)), listAll)).status).toBe(200);
    expect((await post(STATIC_TOKEN, listAll)).status).toBe(401);
  });

  it("checks sign-in before the method", async () => {
    const response = await handleMcpHttpRequest(new Request(MCP_URL, { method: "GET" }), {
      token: undefined,
      getLibrary,
      oauth: oauth(),
    });
    expect(response.status).toBe(401);
    expect(response.headers.get("www-authenticate")).toContain("resource_metadata=");
  });
});
