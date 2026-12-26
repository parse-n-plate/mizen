import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { openPostgres, type Db } from "./db";
import { RecipeStore, resolveLibraryUserId } from "./store";

/**
 * Reads settings from `.env.local` in the Mizen folder, so the server finds them no matter which
 * folder the agent starts it from. Variables already set by the agent's own config win.
 */
export function loadEnvFiles(): void {
  const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  for (const name of [".env.local", ".env"]) {
    const path = resolve(projectRoot, name);
    if (existsSync(path)) process.loadEnvFile(path);
  }
}

const PGLITE_PREFIX = "pglite:";

async function openDatabase(databaseUrl: string): Promise<Db> {
  if (databaseUrl.startsWith(PGLITE_PREFIX)) {
    // For tests and local trials only: an embedded database in a folder, no Supabase needed.
    const { openPglite } = await import("./testing/pglite");
    return openPglite(resolve(databaseUrl.slice(PGLITE_PREFIX.length)));
  }
  return openPostgres(databaseUrl, process.env.MIZEN_DATABASE_CA_CERT || undefined);
}

export interface Library {
  db: Db;
  store: RecipeStore;
  appUrl?: string;
}

const REVISION_MISSING =
  "The recipes table has no revision column. Run supabase/migrations/20261214101500_add_recipe_revision.sql in the Supabase SQL Editor, then start again.";

/** Connects to the configured database and checks it is ready for the MCP server. */
export async function openConfiguredDatabase(): Promise<Db> {
  const databaseUrl = process.env.MIZEN_DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "MIZEN_DATABASE_URL is not set. Add your Supabase database connection string to .env.local (see docs/mcp.md)."
    );
  }

  const db = await openDatabase(databaseUrl);
  try {
    const { rows } = await db.query(
      `select 1 from information_schema.columns
       where table_schema = 'public' and table_name = 'recipes' and column_name = 'revision'`
    );
    if (rows.length === 0) throw new Error(REVISION_MISSING);
    return db;
  } catch (err) {
    await db.close().catch(() => {});
    throw err;
  }
}

/**
 * Connects to the configured database and picks the account whose recipes to use. The local
 * commands read `.env.local` themselves; inside the Mizen app, Next.js has already loaded it.
 */
export async function openLibrary(options: { loadEnv?: boolean } = {}): Promise<Library> {
  if (options.loadEnv !== false) loadEnvFiles();
  const db = await openConfiguredDatabase();
  try {
    const userId = await resolveLibraryUserId(db, process.env.MIZEN_MCP_USER_EMAIL || undefined);
    return {
      db,
      store: new RecipeStore(db, userId),
      appUrl: process.env.MIZEN_APP_URL || undefined,
    };
  } catch (err) {
    await db.close().catch(() => {});
    throw err;
  }
}
