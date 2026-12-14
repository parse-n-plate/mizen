import { openLibrary, type Library } from "@/mcp/config";
import { handleMcpHttpRequest } from "@/mcp/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// One database connection pool per server process, opened on the first authorized request.
let library: Promise<Library> | undefined;

function getLibrary(): Promise<Library> {
  library ??= openLibrary({ loadEnv: false }).catch((err) => {
    library = undefined;
    throw err;
  });
  return library;
}

function handle(request: Request): Promise<Response> {
  return handleMcpHttpRequest(request, { token: process.env.MIZEN_MCP_TOKEN, getLibrary });
}

export { handle as GET, handle as POST, handle as DELETE };
