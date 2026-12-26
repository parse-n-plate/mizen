import { createClient } from "@supabase/supabase-js";

/**
 * OAuth sign-in for remote access. Supabase Auth is the authorization server: it registers
 * assistants, shows the approval page, and issues access tokens. This file only checks those
 * tokens and tells assistants where to sign in.
 */

export interface OAuthSettings {
  /** The address assistants connect to, e.g. https://recipes.example.com/api/mcp. */
  resourceUrl: string;
  /** Where assistants read {@link protectedResourceMetadata}. */
  metadataUrl: string;
  /** Supabase Auth's issuer, e.g. https://ref.supabase.co/auth/v1. */
  issuer: string;
}

type Env = Record<string, string | undefined>;

function origin(value: string | undefined): string | null {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * OAuth is on only when it is switched on and the app knows both its own public address and
 * its Supabase project. Otherwise this returns the reason it is off.
 */
export function readOAuthSettings(env: Env): OAuthSettings | { off: string } {
  if (!["1", "true"].includes((env.MIZEN_MCP_OAUTH ?? "").trim().toLowerCase())) {
    return { off: "MIZEN_MCP_OAUTH is not set to 1." };
  }
  const app = origin(env.MIZEN_APP_URL);
  if (!app) return { off: "MIZEN_APP_URL must be the public address of this Mizen." };
  const supabase = origin(env.NEXT_PUBLIC_SUPABASE_URL);
  if (!supabase || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { off: "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set." };
  }
  return {
    resourceUrl: `${app}/api/mcp`,
    metadataUrl: `${app}/.well-known/oauth-protected-resource/api/mcp`,
    issuer: `${supabase}/auth/v1`,
  };
}

/** What assistants fetch to learn where to sign in (RFC 9728). */
export function protectedResourceMetadata(settings: OAuthSettings) {
  return {
    resource: settings.resourceUrl,
    authorization_servers: [settings.issuer],
    bearer_methods_supported: ["header"],
    resource_name: "Mizen recipes",
  };
}

export interface OAuthCaller {
  userId: string;
  clientId: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Decides whether already signature-checked token claims belong to an assistant a person
 * approved for this Mizen. Returns who is calling, or `null`.
 */
export function callerFromClaims(
  claims: Record<string, unknown> | null | undefined,
  settings: OAuthSettings
): OAuthCaller | null {
  if (!claims) return null;

  // Issued by this Mizen's own Supabase project.
  if (claims.iss !== settings.issuer) return null;

  // Tokens issued through the OAuth server name the assistant they were issued to. Ordinary app
  // sessions do not, so a browser session token cannot be replayed here.
  const clientId = claims.client_id;
  if (typeof clientId !== "string" || !clientId) return null;

  // For a signed-in person, not an anonymous or service token.
  if (claims.role !== "authenticated" || claims.is_anonymous === true) return null;
  const userId = claims.sub;
  if (typeof userId !== "string" || !UUID.test(userId)) return null;

  // Meant for this endpoint. Supabase currently issues its general audience ("authenticated")
  // for every OAuth token, so that is accepted alongside this endpoint's own address; a token
  // naming some other audience is not.
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.some((aud) => aud === "authenticated" || aud === settings.resourceUrl)) {
    return null;
  }

  return { userId: userId.toLowerCase(), clientId };
}

export type OAuthVerifier = (token: string) => Promise<OAuthCaller | null>;

export interface VerifierOptions {
  supabaseUrl: string;
  anonKey: string;
  /** Replaces the network calls to Supabase. Used by tests. */
  fetch?: typeof fetch;
}

/**
 * Checks a token's signature and expiry with Supabase, then its claims. With asymmetric signing
 * keys the signature is checked locally against the project's published keys; with the older
 * shared-secret keys Supabase is asked to confirm the token on every request.
 */
export function createOAuthVerifier(
  settings: OAuthSettings,
  options: VerifierOptions
): OAuthVerifier {
  const supabase = createClient(options.supabaseUrl, options.anonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    ...(options.fetch ? { global: { fetch: options.fetch } } : {}),
  });

  return async (token) => {
    // A JWT has exactly three dot-separated parts; skip the round trip for anything else.
    if (token.split(".").length !== 3) return null;
    try {
      const { data, error } = await supabase.auth.getClaims(token);
      if (error || !data) return null;
      return callerFromClaims(data.claims as Record<string, unknown>, settings);
    } catch {
      return null;
    }
  };
}
