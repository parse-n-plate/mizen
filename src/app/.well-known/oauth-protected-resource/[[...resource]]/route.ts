import { protectedResourceMetadata, readOAuthSettings } from "@/mcp/oauth";

export const dynamic = "force-dynamic";

// Assistants read this without credentials, some of them from a browser.
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "*",
};

/**
 * Tells assistants where to sign in for the MCP endpoint (RFC 9728). Served at
 * `/.well-known/oauth-protected-resource` and at the same path followed by `/api/mcp`, since
 * clients look in either place.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource?: string[] }> }
) {
  const path = (await params).resource?.join("/") ?? "";
  const settings = readOAuthSettings(process.env);
  if ("off" in settings || (path !== "" && path !== "api/mcp")) {
    return new Response("Not found", { status: 404, headers: CORS });
  }
  return Response.json(protectedResourceMetadata(settings), {
    headers: { ...CORS, "cache-control": "public, max-age=300" },
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
