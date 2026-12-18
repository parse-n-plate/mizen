// Handles the Approve, Deny, and "use a different account" buttons on /oauth/consent.
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import {
  OAUTH_CONSENT_PATH,
  consentPath,
  isSameOriginSubmission,
  parseAuthorizationId,
  parseConsentDecision,
} from "@/lib/oauth-consent";

export const dynamic = "force-dynamic";

// 303 so the browser follows with GET. Own-site targets stay relative so the public host is kept
// behind a proxy; the assistant's address comes from Supabase, which checked it at registration.
function seeOther(location: string) {
  return new Response(null, {
    status: 303,
    headers: { Location: location, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

export async function POST(request: Request) {
  if (
    !isSameOriginSubmission(
      request.url,
      request.headers.get("origin"),
      request.headers.get("sec-fetch-site")
    )
  ) {
    return Response.json(
      { error: "Forbidden" },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  let authorizationId: string | null = null;
  let decision: ReturnType<typeof parseConsentDecision> = null;
  try {
    const form = await request.formData();
    const rawId = form.get("authorization_id");
    authorizationId = parseAuthorizationId(typeof rawId === "string" ? rawId : null);
    decision = parseConsentDecision(form.get("decision"));
  } catch {
    // Unreadable body: fall through to the invalid-link page.
  }
  if (!authorizationId || !decision) return seeOther(OAUTH_CONSENT_PATH);

  const back = consentPath(authorizationId);
  const failed = `${back}&failed=1`;

  try {
    const supabase = await createClient();
    if (!supabase) return seeOther(OAUTH_CONSENT_PATH);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    // Signed out since the page loaded: the page asks them to sign in again.
    if (!user) return seeOther(back);

    if (decision === "switch-account") {
      // Sign out of this browser only, then return to the same request to sign in again.
      await supabase.auth.signOut({ scope: "local" });
      return seeOther(back);
    }

    const { data, error } =
      decision === "approve"
        ? await supabase.auth.oauth.approveAuthorization(authorizationId, {
            skipBrowserRedirect: true,
          })
        : await supabase.auth.oauth.denyAuthorization(authorizationId, {
            skipBrowserRedirect: true,
          });

    if (error || !data?.redirect_url) {
      logger.warn({ err: error, decision }, "OAuth consent decision failed");
      return seeOther(failed);
    }
    return seeOther(data.redirect_url);
  } catch (err) {
    logger.warn({ err, decision }, "OAuth consent decision failed");
    return seeOther(failed);
  }
}
