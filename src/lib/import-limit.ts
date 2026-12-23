import { createHash, randomUUID } from "node:crypto";
import { accountsEnabled } from "@/lib/accounts";
import { createAdminClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";

/**
 * Recipe imports call a paid model, so they are limited per browser and per
 * network each UTC day. Counts live on the server (Supabase when a service key is
 * set, memory otherwise), so clearing browser storage doesn't reset them.
 */

const log = logger.child({ module: "import-limit" });

export const IMPORT_TOKEN_COOKIE = "mizen_import_id";
const TOKEN_PATTERN = /^[a-f0-9-]{36}$/;

// Generous enough for real cooking, low enough to keep model costs predictable.
const DEFAULT_PER_BROWSER = 10;
const DEFAULT_PER_NETWORK = 30;

export type ImportLimitConfig = { perBrowser: number; perNetwork: number };

function readLimit(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

/** 0 turns a limit off. Copies with accounts are off unless configured. */
export function getImportLimitConfig(env: NodeJS.ProcessEnv = process.env): ImportLimitConfig {
  const defaults = accountsEnabled
    ? { perBrowser: 0, perNetwork: 0 }
    : { perBrowser: DEFAULT_PER_BROWSER, perNetwork: DEFAULT_PER_NETWORK };
  return {
    perBrowser: readLimit(env.MIZEN_IMPORTS_PER_BROWSER_PER_DAY, defaults.perBrowser),
    perNetwork: readLimit(env.MIZEN_IMPORTS_PER_NETWORK_PER_DAY, defaults.perNetwork),
  };
}

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

export function readImportToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === IMPORT_TOKEN_COOKIE) {
      const value = rest.join("=");
      return TOKEN_PATTERN.test(value) ? value : null;
    }
  }
  return null;
}

function hashKey(kind: string, value: string): string {
  return createHash("sha256").update(`mizen-import:${kind}:${value}`).digest("hex");
}

export type LimitCheck = { key: string; limit: number; reason: "browser" | "network" };

/**
 * Returns the index of the first check whose limit is already reached, or -1 when
 * the import is allowed (and has been counted against every check).
 */
export type ImportUsageStore = (checks: LimitCheck[], day: string) => Promise<number>;

const memoryUsage = new Map<string, number>();

export const memoryStore: ImportUsageStore = async (checks, day) => {
  for (const key of memoryUsage.keys()) {
    if (!key.endsWith(`:${day}`)) memoryUsage.delete(key);
  }
  const blocked = checks.findIndex(
    (check) => (memoryUsage.get(`${check.key}:${day}`) ?? 0) >= check.limit
  );
  if (blocked !== -1) return blocked;
  for (const check of checks) {
    const id = `${check.key}:${day}`;
    memoryUsage.set(id, (memoryUsage.get(id) ?? 0) + 1);
  }
  return -1;
};

export function resetMemoryImportUsage() {
  memoryUsage.clear();
}

const supabaseStore: ImportUsageStore = async (checks) => {
  const admin = createAdminClient();
  if (!admin) return memoryStore(checks, utcDay());
  const { data, error } = await admin.rpc("consume_recipe_import", {
    p_keys: checks.map((check) => check.key),
    p_limits: checks.map((check) => check.limit),
  });
  if (error || !Number.isInteger(data)) {
    // Keep imports working if the table is missing or Supabase is unreachable.
    log.warn({ err: error }, "Shared import limit unavailable; using this server's memory");
    return memoryStore(checks, utcDay());
  }
  return (data as number) - 1;
};

function utcDay(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export type ImportLimitResult =
  | { allowed: true; newToken: string | null }
  | { allowed: false; newToken: string | null; reason: "browser" | "network"; limit: number };

export async function consumeImport(
  request: Request,
  {
    config = getImportLimitConfig(),
    store = supabaseStore,
    now = new Date(),
  }: { config?: ImportLimitConfig; store?: ImportUsageStore; now?: Date } = {}
): Promise<ImportLimitResult> {
  const existingToken = readImportToken(request.headers.get("cookie"));
  const token = existingToken ?? randomUUID();
  const newToken = existingToken ? null : token;

  const checks: LimitCheck[] = [];
  if (config.perBrowser > 0) {
    checks.push({ key: hashKey("browser", token), limit: config.perBrowser, reason: "browser" });
  }
  if (config.perNetwork > 0) {
    checks.push({
      key: hashKey("network", getClientIp(request.headers)),
      limit: config.perNetwork,
      reason: "network",
    });
  }
  if (checks.length === 0) return { allowed: true, newToken };

  const blocked = await store(checks, utcDay(now));
  if (blocked < 0 || blocked >= checks.length) return { allowed: true, newToken };
  return { allowed: false, newToken, reason: checks[blocked].reason, limit: checks[blocked].limit };
}

export function importLimitMessage(result: { reason: "browser" | "network"; limit: number }) {
  return result.reason === "browser"
    ? `You\u2019ve added ${result.limit} recipes today, which is the daily limit. You can add more tomorrow.`
    : "A lot of recipes were added from your network today. You can add more tomorrow.";
}

export function importTokenCookie(token: string) {
  return {
    name: IMPORT_TOKEN_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/api/parse",
    maxAge: 60 * 60 * 24 * 365,
  };
}
