// Pure logic for the assistant approval page at /oauth/consent. No Supabase or Next imports, so
// it can be tested on its own and used from both server and client code.

export const OAUTH_CONSENT_PATH = "/oauth/consent";

const MAX_AUTHORIZATION_ID_LENGTH = 255;
const MAX_CLIENT_NAME_LENGTH = 80;
// Any real origin is fine as a base; it only lets URL parse a bare path.
const PARSE_BASE = "https://mizen.invalid";

/**
 * Returns the path when it is safe to send a person to after sign-in, otherwise null.
 * Safe means a path on this site: it starts with one "/", has no scheme or host, and cannot be
 * read as one by a browser ("//host", "/\host", or control characters that browsers strip).
 */
export function safeReturnPath(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 2048) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  // Browsers treat "\" as "/" and drop tabs and newlines, so reject both anywhere in the value.
  if (/[\\\u0000-\u001f\u007f]/.test(raw)) return null;
  try {
    const url = new URL(raw, PARSE_BASE);
    if (url.origin !== PARSE_BASE) return null;
  } catch {
    return null;
  }
  return raw;
}

/** Reads `authorization_id` from the query string. Null when missing or not a plausible id. */
export function parseAuthorizationId(raw: string | string[] | undefined | null): string | null {
  if (typeof raw !== "string") return null;
  const id = raw.trim();
  if (id.length === 0 || id.length > MAX_AUTHORIZATION_ID_LENGTH) return null;
  if (!/^[A-Za-z0-9._~-]+$/.test(id)) return null;
  return id;
}

/** The approval page address for one request, used as the return path after sign-in. */
export function consentPath(authorizationId: string): string {
  return `${OAUTH_CONSENT_PATH}?authorization_id=${encodeURIComponent(authorizationId)}`;
}

/**
 * Turns the address an assistant will return to into the short text shown on the approval page.
 * Web addresses show the host only (in its ASCII form, so look-alike letters are visible).
 * App addresses such as `cursor://callback` have no web host, so the scheme is kept. Null when the
 * value cannot be read as an address at all.
 */
export function redirectDisplayHost(redirectUri: unknown): string | null {
  if (typeof redirectUri !== "string" || redirectUri.trim() === "") return null;
  let url: URL;
  try {
    url = new URL(redirectUri.trim());
  } catch {
    return null;
  }
  if (url.protocol === "https:" || url.protocol === "http:") {
    if (!url.host) return null;
    // Plain http is only expected for apps on the person's own device; say so when it is not.
    return url.protocol === "http:" && !isLoopbackHost(url.hostname)
      ? `${url.host} (not encrypted)`
      : url.host;
  }
  if (url.protocol === "javascript:" || url.protocol === "data:" || url.protocol === "vbscript:") {
    return null;
  }
  return url.host ? `${url.protocol}//${url.host}` : url.protocol;
}

function isLoopbackHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/** Cleans an app name supplied by the assistant so it is safe and readable as plain text. */
export function displayClientName(name: unknown): string {
  if (typeof name !== "string") return "An unnamed app";
  const cleaned = name
    // Control characters and the invisible direction marks used to disguise text.
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "An unnamed app";
  return cleaned.length > MAX_CLIENT_NAME_LENGTH
    ? `${cleaned.slice(0, MAX_CLIENT_NAME_LENGTH - 1).trimEnd()}…`
    : cleaned;
}

/** Account details an assistant also receives, based on the scopes it asked for. */
export function accountDetailsShared(scope: unknown): string[] {
  if (typeof scope !== "string") return [];
  const scopes = new Set(scope.split(/\s+/).filter(Boolean));
  const shared: string[] = [];
  if (scopes.has("email")) shared.push("email address");
  if (scopes.has("profile")) shared.push("name and profile picture");
  if (scopes.has("phone")) shared.push("phone number");
  return shared;
}

/** Same-site check for the Approve and Deny form, to block submissions from other sites. */
export function isSameOriginSubmission(
  requestUrl: string,
  originHeader: string | null,
  secFetchSite: string | null
): boolean {
  let origin: string;
  try {
    origin = new URL(requestUrl).origin;
  } catch {
    return false;
  }
  if (!originHeader || originHeader !== origin) return false;
  return secFetchSite === null || secFetchSite === "same-origin";
}

export type ConsentDecision = "approve" | "deny" | "switch-account";

export function parseConsentDecision(raw: unknown): ConsentDecision | null {
  return raw === "approve" || raw === "deny" || raw === "switch-account" ? raw : null;
}

export type ConsentView =
  | { kind: "invalid" }
  | { kind: "sign-in"; returnTo: string }
  | { kind: "expired" }
  | { kind: "redirect"; url: string }
  | {
      kind: "approve";
      authorizationId: string;
      clientName: string;
      returnHost: string | null;
      email: string | null;
      accountDetails: string[];
    };

/**
 * What to show before asking Supabase about the request. Null means the person is signed in and
 * the request details should be fetched next.
 */
export function consentViewBeforeDetails(input: {
  configured: boolean;
  authorizationId: string | null;
  signedIn: boolean;
  failed?: boolean;
}): ConsentView | null {
  if (!input.configured || !input.authorizationId) return { kind: "invalid" };
  if (input.failed) return { kind: "expired" };
  if (!input.signedIn) return { kind: "sign-in", returnTo: consentPath(input.authorizationId) };
  return null;
}

/** What to show once Supabase has answered `getAuthorizationDetails`. */
export function consentViewFromDetails(
  result: { data: unknown; error: unknown },
  fallbackEmail: string | null
): ConsentView {
  if (result.error || !isRecord(result.data)) return { kind: "expired" };
  const data = result.data;

  if (typeof data.authorization_id !== "string" || data.authorization_id === "") {
    // No request to approve: the person approved this app before, so Supabase hands back the
    // address to continue to.
    return typeof data.redirect_url === "string" && data.redirect_url !== ""
      ? { kind: "redirect", url: data.redirect_url }
      : { kind: "expired" };
  }

  const client = isRecord(data.client) ? data.client : {};
  const user = isRecord(data.user) ? data.user : {};
  return {
    kind: "approve",
    authorizationId: data.authorization_id,
    clientName: displayClientName(client.name),
    returnHost: redirectDisplayHost(data.redirect_uri),
    email: typeof user.email === "string" && user.email ? user.email : fallbackEmail,
    accountDetails: accountDetailsShared(data.scope),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
