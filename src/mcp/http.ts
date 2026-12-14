import { createHash, timingSafeEqual } from "node:crypto";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { RecipeOperations } from "./operations";
import { createMizenMcpServer } from "./server";
import type { OAuthVerifier } from "./oauth";
import type { RecipeStore } from "./store";

/**
 * Remote access: the same recipe tools over Streamable HTTP, for agents that connect by URL.
 * Every request must carry either the secret access token or, when OAuth sign-in is on, a token
 * issued to an assistant the person approved. Nothing is read from the request body or the
 * database until that has been checked.
 */

/** Shorter tokens are refused outright, so a guessable one cannot be configured by mistake. */
export const MIN_TOKEN_LENGTH = 32;

export type TokenSetting =
  | { status: "ok"; token: string }
  | { status: "off" }
  | { status: "too_short" };

export function readTokenSetting(value: string | undefined): TokenSetting {
  const token = value?.trim();
  if (!token) return { status: "off" };
  if (token.length < MIN_TOKEN_LENGTH) return { status: "too_short" };
  return { status: "ok", token };
}

/** Compares in constant time, so the response time says nothing about how close a guess was. */
export function isAuthorized(request: Request, token: string): boolean {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(match[1].trim()), digest(token));
}

function jsonError(status: number, message: string, headers: Record<string, string> = {}) {
  return new Response(
    JSON.stringify({ jsonrpc: "2.0", error: { code: -32000, message }, id: null }),
    {
      status,
      headers: { "content-type": "application/json", "cache-control": "no-store", ...headers },
    }
  );
}

export interface RemoteLibrary {
  store: RecipeStore;
  appUrl?: string;
}

export interface McpHttpOAuth {
  /** Where assistants learn how to sign in; sent with every 401. */
  metadataUrl: string;
  /** Returns who a signed-in assistant is acting for, or `null` for a token that is not valid. */
  verify: OAuthVerifier;
  /** Opens the library of the person who signed in. */
  getLibraryForUser: (userId: string) => Promise<RemoteLibrary>;
}

export interface McpHttpOptions {
  /** The value of MIZEN_MCP_TOKEN. Requests that send it use the configured library. */
  token: string | undefined;
  /** Opens (or returns the already open) configured library. Called only for the access token. */
  getLibrary: () => Promise<RemoteLibrary>;
  /** Set when OAuth sign-in is on. */
  oauth?: McpHttpOAuth;
}

function bearerToken(request: Request): string | null {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

export async function handleMcpHttpRequest(
  request: Request,
  options: McpHttpOptions
): Promise<Response> {
  const setting = readTokenSetting(options.token);
  if (setting.status === "too_short") {
    console.error(
      `[mizen-mcp] MIZEN_MCP_TOKEN is shorter than ${MIN_TOKEN_LENGTH} characters, so it is ignored.`
    );
  }
  const accessToken = setting.status === "ok" ? setting.token : null;
  if (!accessToken && !options.oauth) {
    return jsonError(404, "Remote access is not turned on for this Mizen.");
  }

  // Work out who is calling before reading the body or opening any library.
  const unauthorized = () =>
    jsonError(401, "Sign in or send a valid access token.", {
      "www-authenticate": options.oauth
        ? `Bearer realm="mizen-mcp", resource_metadata="${options.oauth.metadataUrl}"`
        : 'Bearer realm="mizen-mcp"',
    });

  const presented = bearerToken(request);
  if (!presented) return unauthorized();

  let openLibrary: () => Promise<RemoteLibrary>;
  if (accessToken && isAuthorized(request, accessToken)) {
    openLibrary = options.getLibrary;
  } else {
    const caller = options.oauth ? await options.oauth.verify(presented) : null;
    if (!caller || !options.oauth) return unauthorized();
    const { getLibraryForUser } = options.oauth;
    openLibrary = () => getLibraryForUser(caller.userId);
  }

  // Each request is handled on its own, with no session kept between requests, so the endpoint
  // works on hosts that run every request in a fresh process. That leaves nothing to stream or
  // close, so only POST is offered.
  if (request.method !== "POST") {
    return jsonError(405, "Use POST.", { allow: "POST" });
  }

  let library: RemoteLibrary;
  try {
    library = await openLibrary();
  } catch (err) {
    console.error(
      "[mizen-mcp] could not open the library:",
      err instanceof Error ? err.message : err
    );
    return jsonError(503, "The recipe library is not available. Check the server's settings.");
  }

  const server = createMizenMcpServer(new RecipeOperations(library.store, library.appUrl));
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  try {
    await server.connect(transport);
    return await transport.handleRequest(request);
  } finally {
    await server.close().catch(() => {});
  }
}
