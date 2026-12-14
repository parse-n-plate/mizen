import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { handleMcpHttpRequest, isAuthorized, readTokenSetting } from "../http";
import { importLibrary } from "../library";
import { RecipeStore } from "../store";
import { addUser, openPglite, type PgliteDb } from "../testing/pglite";
import { SAMPLE_IDS, SAMPLE_LIBRARY } from "../testing/sample-library";

const TOKEN = "t".repeat(40);
const URL_ = "https://recipes.example.com/api/mcp";

let db: PgliteDb;
let store: RecipeStore;
const getLibrary = vi.fn(async () => ({ store, appUrl: "https://recipes.example.com" }));

/** Sends requests straight to the handler, the way the app route does. */
const fetchHandler =
  (token: string | undefined = TOKEN): typeof fetch =>
  async (input, init) =>
    handleMcpHttpRequest(new Request(input as string | URL, init), { token, getLibrary });

const UNSET = Symbol("unset");

function post(
  body: unknown,
  headers: Record<string, string> = {},
  token: string | typeof UNSET = TOKEN
) {
  return handleMcpHttpRequest(
    new Request(URL_, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...headers,
      },
      body: JSON.stringify(body),
    }),
    { token: token === UNSET ? undefined : token, getLibrary }
  );
}

const searchCall = {
  jsonrpc: "2.0",
  id: 1,
  method: "tools/call",
  params: { name: "search_recipes", arguments: { query: "chickpeas" } },
};
const createCall = {
  jsonrpc: "2.0",
  id: 2,
  method: "tools/call",
  params: {
    name: "create_recipe",
    arguments: {
      title: "Should Not Exist",
      ingredients: [{ ingredient: "water" }],
      steps: ["Boil."],
    },
  },
};

beforeAll(async () => {
  db = await openPglite();
  store = new RecipeStore(db, await addUser(db, "cook@example.com"));
  await importLibrary(store, SAMPLE_LIBRARY, { dryRun: false });
}, 30_000);

afterAll(() => db.close());

describe("remote access without valid credentials", () => {
  it.each([
    ["no Authorization header", {}],
    ["a wrong token", { authorization: `Bearer ${"x".repeat(40)}` }],
    ["a token with extra characters", { authorization: `Bearer ${TOKEN}x` }],
    ["a prefix of the token", { authorization: `Bearer ${TOKEN.slice(0, 39)}` }],
    ["the token without the Bearer scheme", { authorization: TOKEN }],
    ["Basic credentials", { authorization: `Basic ${btoa(`user:${TOKEN}`)}` }],
    ["an empty Bearer value", { authorization: "Bearer " }],
  ])("rejects %s before touching the library", async (_label, headers) => {
    getLibrary.mockClear();
    for (const body of [searchCall, createCall]) {
      const response = await post(body, headers);
      expect(response.status).toBe(401);
      expect(response.headers.get("www-authenticate")).toContain("Bearer");
      expect(await response.text()).not.toContain("Chickpea");
    }
    expect(getLibrary).not.toHaveBeenCalled();
    expect((await store.list()).map((row) => row.recipe.title)).not.toContain("Should Not Exist");
  });

  it("does not accept the token in the URL", async () => {
    const response = await handleMcpHttpRequest(
      new Request(`${URL_}?token=${TOKEN}&access_token=${TOKEN}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(searchCall),
      }),
      { token: TOKEN, getLibrary }
    );
    expect(response.status).toBe(401);
  });

  it("is off when no token is configured, even if the caller sends one", async () => {
    getLibrary.mockClear();
    for (const token of [UNSET, "", "   "] as const) {
      const response = await post(searchCall, { authorization: `Bearer ${TOKEN}` }, token);
      expect(response.status).toBe(404);
    }
    // A caller cannot match an unset token by sending an empty one.
    expect((await post(searchCall, { authorization: "Bearer " }, "")).status).toBe(404);
    expect(getLibrary).not.toHaveBeenCalled();
  });

  it("stays off when the configured token is too short", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await post(searchCall, { authorization: "Bearer hunter2" }, "hunter2");
    expect(response.status).toBe(404);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("MIZEN_MCP_TOKEN"));
    error.mockRestore();
  });

  it("checks the token before the method", async () => {
    const response = await handleMcpHttpRequest(new Request(URL_, { method: "GET" }), {
      token: TOKEN,
      getLibrary,
    });
    expect(response.status).toBe(401);
  });
});

describe("remote access with the token", () => {
  it("serves the same tools to a real MCP client over HTTP", async () => {
    const client = new Client({ name: "remote-agent", version: "1.0.0" });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(URL_), {
        fetch: fetchHandler(),
        requestInit: { headers: { authorization: `Bearer ${TOKEN}` } },
      })
    );

    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual([
      "create_recipe",
      "get_recipe",
      "search_recipes",
      "update_recipe",
    ]);
    expect(client.getInstructions()).toContain("ask which one");

    const found = await client.callTool({
      name: "search_recipes",
      arguments: { query: "chickpeas", field: "ingredient" },
    });
    expect(found.structuredContent).toMatchObject({
      recipes: [{ id: SAMPLE_IDS.stew, url: expect.stringContaining("/r/smoky-chickpea-stew") }],
    });

    const created = (
      await client.callTool({
        name: "create_recipe",
        arguments: {
          title: "Remote Toast",
          ingredients: [{ amount: "2", units: "slices", ingredient: "bread" }],
          steps: ["Toast the bread."],
        },
      })
    ).structuredContent as { id: string; revision: number };
    expect(created.revision).toBe(1);

    const edited = await client.callTool({
      name: "update_recipe",
      arguments: { recipe_id: created.id, expected_revision: 1, changes: { servings: 2 } },
    });
    expect(edited.structuredContent).toMatchObject({ id: created.id, revision: 2, servings: 2 });

    const stale = await client.callTool({
      name: "update_recipe",
      arguments: { recipe_id: created.id, expected_revision: 1, changes: { servings: 9 } },
    });
    expect(stale.isError).toBe(true);

    // The write went to the same store local agents and the app use.
    expect((await store.get(created.id))?.recipe.servings).toBe(2);
    await client.close();
  });

  it("a real MCP client without the token cannot connect", async () => {
    const client = new Client({ name: "stranger", version: "1.0.0" });
    await expect(
      client.connect(new StreamableHTTPClientTransport(new URL(URL_), { fetch: fetchHandler() }))
    ).rejects.toThrow();
  });

  it("accepts the Bearer scheme in any letter case", async () => {
    const response = await post(searchCall, { authorization: `bearer ${TOKEN}` });
    expect(response.status).toBe(200);
    expect(await response.text()).toContain("Smoky Chickpea Stew");
  });

  it("only offers POST", async () => {
    for (const method of ["GET", "DELETE"]) {
      const response = await handleMcpHttpRequest(
        new Request(URL_, { method, headers: { authorization: `Bearer ${TOKEN}` } }),
        { token: TOKEN, getLibrary }
      );
      expect(response.status).toBe(405);
      expect(response.headers.get("allow")).toBe("POST");
    }
  });

  it("reports an unavailable library without leaking the reason", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await handleMcpHttpRequest(
      new Request(URL_, {
        method: "POST",
        headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" },
        body: JSON.stringify(searchCall),
      }),
      {
        token: TOKEN,
        getLibrary: async () => {
          throw new Error("password authentication failed for user postgres");
        },
      }
    );
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("password");
    error.mockRestore();
  });
});

describe("token helpers", () => {
  it("reads the setting", () => {
    expect(readTokenSetting(undefined)).toEqual({ status: "off" });
    expect(readTokenSetting("short")).toEqual({ status: "too_short" });
    expect(readTokenSetting(` ${TOKEN} `)).toEqual({ status: "ok", token: TOKEN });
  });

  it("compares the whole token", () => {
    const request = (value: string) => new Request(URL_, { headers: { authorization: value } });
    expect(isAuthorized(request(`Bearer ${TOKEN}`), TOKEN)).toBe(true);
    expect(isAuthorized(request(`Bearer ${TOKEN.toUpperCase()}`), TOKEN)).toBe(false);
    expect(isAuthorized(request(""), TOKEN)).toBe(false);
  });
});
