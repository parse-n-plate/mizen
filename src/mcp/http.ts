import { createHash, timingSafeEqual } from "node:crypto";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { RecipeOperations } from "./operations";
import { createMizenMcpServer } from "./server";
import type { RecipeStore } from "./store";

/**
 * Remote access: the same recipe tools over Streamable HTTP, for agents that connect by URL.
 * Every request must carry the secret access token. Nothing is read from the request body or the
 * database until the token has been checked.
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

export interface McpHttpOptions {
  /** The value of MIZEN_MCP_TOKEN. */
  token: string | undefined;
  /** Opens (or returns the already open) library. Called only for authorized requests. */
  getLibrary: () => Promise<RemoteLibrary>;
}

export async function handleMcpHttpRequest(
  request: Request,
  options: McpHttpOptions
): Promise<Response> {
  const setting = readTokenSetting(options.token);
  if (setting.status === "off") {
    return jsonError(404, "Remote access is not turned on for this Mizen.");
  }
  if (setting.status === "too_short") {
    console.error(
      `[mizen-mcp] MIZEN_MCP_TOKEN is shorter than ${MIN_TOKEN_LENGTH} characters, so remote access stays off.`
    );
    return jsonError(404, "Remote access is not turned on for this Mizen.");
  }
  if (!isAuthorized(request, setting.token)) {
    return jsonError(401, "A valid access token is required.", {
      "www-authenticate": 'Bearer realm="mizen-mcp"',
    });
  }

  // Each request is handled on its own, with no session kept between requests, so the endpoint
  // works on hosts that run every request in a fresh process. That leaves nothing to stream or
  // close, so only POST is offered.
  if (request.method !== "POST") {
    return jsonError(405, "Use POST.", { allow: "POST" });
  }

  let library: RemoteLibrary;
  try {
    library = await options.getLibrary();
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
