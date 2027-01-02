import { openConfiguredDatabase } from "@/mcp/config";
import type { Db } from "@/mcp/db";
import { handleMcpHttpRequest, type McpHttpOAuth, type RemoteLibrary } from "@/mcp/http";
import { createOAuthVerifier, readOAuthSettings } from "@/mcp/oauth";
import { RecipeStore, resolveLibraryUserId } from "@/mcp/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Caches one promise per server process and forgets it on failure, so the next request retries. */
function once<T>(open: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | undefined;
  return () =>
    (cached ??= open().catch((err) => {
      cached = undefined;
      throw err;
    }));
}

const appUrl = () => process.env.MIZEN_APP_URL || undefined;

// One database connection pool per server process, opened on the first authorized request.
const getDb = once<Db>(openConfiguredDatabase);

// The access token works on the configured library.
const getLibrary = once<RemoteLibrary>(async () => {
  const db = await getDb();
  const userId = await resolveLibraryUserId(db, process.env.MIZEN_MCP_USER_EMAIL || undefined);
  return { store: new RecipeStore(db, userId), appUrl: appUrl() };
});

// OAuth sign-in works on the library of whoever signed in.
let oauth: McpHttpOAuth | undefined | null = null;
function getOAuth(): McpHttpOAuth | undefined {
  if (oauth !== null) return oauth;
  const settings = readOAuthSettings(process.env);
  if ("off" in settings) return (oauth = undefined);
  return (oauth = {
    metadataUrl: settings.metadataUrl,
    verify: createOAuthVerifier(settings, {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    }),
    getLibraryForUser: async (userId) => ({
      store: new RecipeStore(await getDb(), userId),
      appUrl: appUrl(),
    }),
  });
}

function handle(request: Request): Promise<Response> {
  return handleMcpHttpRequest(request, {
    token: process.env.MIZEN_MCP_TOKEN,
    getLibrary,
    oauth: getOAuth(),
  });
}

export { handle as GET, handle as POST, handle as DELETE };
