import { Pool, type PoolConfig } from "pg";
import { readFileSync } from "node:fs";

/** The small slice of a Postgres client the recipe store needs. */
export interface Queryable {
  query<Row = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: Row[] }>;
}

export interface Db extends Queryable {
  /** Runs `work` in one transaction: every write commits together or none do. */
  transaction<T>(work: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

/**
 * Builds the connection settings. TLS is decided here from `sslmode` and the optional CA
 * certificate, then every ssl option is removed from the string so the driver cannot override it:
 * - `sslmode=disable`: no TLS.
 * - a CA certificate: TLS, and the server must present a certificate signed by it.
 * - `sslmode=verify-ca` or `verify-full` without a CA certificate: refused, because the check
 *   that was asked for cannot be done.
 * - otherwise: no TLS for a database on this computer; for any other host, TLS without checking
 *   the server's identity. Supabase signs its certificates with its own authority, which Node
 *   does not trust by default.
 */
export function poolConfigFromUrl(connectionString: string, caCertPath?: string): PoolConfig {
  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    throw new Error(
      "MIZEN_DATABASE_URL is not a valid connection string. If the password has characters such as @ / # or ?, replace them with their percent codes (for example @ becomes %40)."
    );
  }
  const sslmode = url.searchParams.get("sslmode")?.toLowerCase();
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith("ssl")) url.searchParams.delete(key);
  }

  const config: PoolConfig = { connectionString: url.toString(), max: 3 };
  if (sslmode === "disable") {
    config.ssl = false;
  } else if (caCertPath) {
    config.ssl = { ca: readFileSync(caCertPath, "utf8"), rejectUnauthorized: true };
  } else if (sslmode === "verify-ca" || sslmode === "verify-full") {
    throw new Error(
      `MIZEN_DATABASE_URL asks for sslmode=${sslmode}, which needs the database certificate. Set MIZEN_DATABASE_CA_CERT to the certificate file, or remove sslmode from the connection string.`
    );
  } else if (!LOCAL_HOSTS.has(url.hostname)) {
    config.ssl = { rejectUnauthorized: false };
  }
  return config;
}

export function openPostgres(connectionString: string, caCertPath?: string): Db {
  const pool = new Pool(poolConfigFromUrl(connectionString, caCertPath));
  // An idle connection dropping must not crash the server; the next query reconnects.
  pool.on("error", (err) => console.error("[mizen-mcp] database connection error:", err.message));

  return {
    async query<Row>(sql: string, params?: unknown[]) {
      const result = await pool.query(sql, params);
      return { rows: result.rows as Row[] };
    },
    async transaction<T>(work: (tx: Queryable) => Promise<T>) {
      const client = await pool.connect();
      try {
        await client.query("begin");
        const value = await work({
          async query<Row>(sql: string, params?: unknown[]) {
            const result = await client.query(sql, params);
            return { rows: result.rows as Row[] };
          },
        });
        await client.query("commit");
        return value;
      } catch (err) {
        await client.query("rollback").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}
