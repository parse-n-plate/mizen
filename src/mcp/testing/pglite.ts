import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Db, Queryable } from "../db";

/**
 * An embedded Postgres for tests and local trials, set up with the same schema file self-hosters
 * run in Supabase. It is not a place to keep a real library: the Mizen app cannot read it.
 */

const schemaPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../supabase/self-host-schema.sql"
);

// The parts of Supabase the schema file expects to exist already.
const SUPABASE_STUBS = `
  create role anon;
  create role authenticated;
  create role service_role;
  create schema auth;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text unique,
    created_at timestamptz not null default now()
  );
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
`;

export interface PgliteDb extends Db {
  raw: PGlite;
}

/** Opens (and on first use, sets up) a database in `dataDir`, or in memory when omitted. */
export async function openPglite(dataDir?: string): Promise<PgliteDb> {
  const raw = new PGlite(dataDir);
  await raw.waitReady;

  const { rows } = await raw.query(`select 1 from pg_namespace where nspname = 'auth'`);
  if (rows.length === 0) {
    await raw.exec(SUPABASE_STUBS);
    await raw.exec(readFileSync(schemaPath, "utf8"));
  }

  return {
    raw,
    async query<Row>(sql: string, params?: unknown[]) {
      const result = await raw.query<Row>(sql, params);
      return { rows: result.rows };
    },
    transaction<T>(work: (tx: Queryable) => Promise<T>) {
      return raw.transaction((tx) =>
        work({
          async query<Row>(sql: string, params?: unknown[]) {
            const result = await tx.query<Row>(sql, params);
            return { rows: result.rows };
          },
        })
      ) as Promise<T>;
    },
    close: () => raw.close(),
  };
}

export async function addUser(db: Queryable, email: string): Promise<string> {
  const { rows } = await db.query<{ id: string }>(
    `insert into auth.users (email) values ($1) returning id`,
    [email]
  );
  return rows[0].id;
}
