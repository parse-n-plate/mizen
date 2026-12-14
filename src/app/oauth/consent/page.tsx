import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { OAuthConsentSignIn } from "@/components/OAuthConsentSignIn";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/logger";
import {
  consentViewBeforeDetails,
  consentViewFromDetails,
  parseAuthorizationId,
  type ConsentView,
} from "@/lib/oauth-consent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connect an assistant · Mizen",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function resolveView(params: Awaited<SearchParams>): Promise<ConsentView> {
  const authorizationId = parseAuthorizationId(params.authorization_id);
  const failed = params.failed === "1";

  let email: string | null = null;
  let signedIn = false;
  let supabase: Awaited<ReturnType<typeof createClient>> = null;

  if (isSupabaseConfigured && authorizationId) {
    try {
      supabase = await createClient();
      const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
      signedIn = !!data.user;
      email = data.user?.email ?? null;
    } catch (err) {
      logger.warn({ err }, "OAuth consent: could not read the session");
      return { kind: "expired" };
    }
  }

  const early = consentViewBeforeDetails({
    configured: isSupabaseConfigured && (!authorizationId || !!supabase),
    authorizationId,
    signedIn,
    failed,
  });
  if (early) return early;

  try {
    const result = await supabase!.auth.oauth.getAuthorizationDetails(authorizationId!);
    return consentViewFromDetails(result, email);
  } catch (err) {
    logger.warn({ err }, "OAuth consent: could not load the request");
    return { kind: "expired" };
  }
}

export default async function OAuthConsentPage({ searchParams }: { searchParams: SearchParams }) {
  const view = await resolveView(await searchParams);

  // Approved before: Supabase returns where to continue. Kept outside try/catch because
  // redirect() works by throwing.
  if (view.kind === "redirect") redirect(view.url);

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center justify-center bg-white px-5 py-10 text-stone-900 dark:bg-[var(--color-dark-surface)] dark:text-stone-100 sm:px-8">
      <main className="w-full max-w-md min-w-0">
        <div className="mb-8 flex items-center gap-2 font-serif text-lg font-semibold text-stone-900 dark:text-stone-50">
          <Image
            src="/apple-touch-icon.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 shrink-0"
          />
          Mizen
        </div>

        {view.kind === "invalid" && (
          <Message title="This link is not valid">
            To connect an assistant to Mizen, start from the assistant and follow its steps to
            connect.
          </Message>
        )}

        {view.kind === "expired" && (
          <Message title="This request has expired">
            Go back to the assistant and connect again.
          </Message>
        )}

        {view.kind === "sign-in" && (
          <>
            <Message title="Sign in to connect an assistant">
              An assistant is asking to use your Mizen recipes. Sign in to see the request. Nothing
              is shared until you approve it.
            </Message>
            <div className="mt-8">
              <OAuthConsentSignIn returnTo={view.returnTo} />
            </div>
          </>
        )}

        {view.kind === "approve" && <Approval view={view} />}
      </main>
    </div>
  );
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h1 className="text-balance font-serif text-3xl font-bold leading-tight tracking-[-0.02em] text-stone-950 dark:text-stone-50">
        {title}
      </h1>
      <p className="mt-3 text-pretty font-sans text-base leading-relaxed text-stone-600 dark:text-stone-300">
        {children}
      </p>
    </>
  );
}

function Approval({ view }: { view: Extract<ConsentView, { kind: "approve" }> }) {
  return (
    <>
      {/* The app name and return address come from the assistant, so they are plain text only. */}
      <h1 className="text-balance break-words font-serif text-3xl font-bold leading-tight tracking-[-0.02em] text-stone-950 dark:text-stone-50">
        Let {view.clientName} use your recipes?
      </h1>
      <p className="mt-3 text-pretty font-sans text-base leading-relaxed text-stone-600 dark:text-stone-300">
        It will be able to find, read, add, and edit the recipes in your Mizen library. It cannot
        delete recipes.
      </p>
      {view.accountDetails.length > 0 && (
        <p className="mt-2 text-pretty font-sans text-base leading-relaxed text-stone-600 dark:text-stone-300">
          It will also see your {formatList(view.accountDetails)}.
        </p>
      )}

      <dl className="mt-6 divide-y divide-stone-200 rounded-xl border border-stone-200 font-sans text-sm dark:divide-stone-800 dark:border-stone-800">
        <Detail label="App">{view.clientName}</Detail>
        <Detail label="Returns you to">
          {view.returnHost ?? "An address Mizen could not read"}
        </Detail>
        <Detail label="Mizen account">{view.email ?? "Your signed-in account"}</Detail>
      </dl>
      <p className="mt-3 text-pretty font-sans text-sm leading-relaxed text-stone-500 dark:text-stone-400">
        Only approve if you started this from the assistant and the address above belongs to it.
      </p>

      <form
        method="post"
        action="/oauth/consent/decision"
        className="mt-6 flex flex-col gap-3 sm:flex-row-reverse"
      >
        <input type="hidden" name="authorization_id" value={view.authorizationId} />
        <Button
          type="submit"
          name="decision"
          value="approve"
          variant="primary-blue"
          size="lg"
          className="h-11 w-full transition-none sm:flex-1"
        >
          Approve
        </Button>
        <Button
          type="submit"
          name="decision"
          value="deny"
          variant="outline"
          size="lg"
          className="h-11 w-full transition-none sm:flex-1"
        >
          Deny
        </Button>
      </form>

      <form method="post" action="/oauth/consent/decision" className="mt-6 text-center">
        <input type="hidden" name="authorization_id" value={view.authorizationId} />
        <span className="font-sans text-sm text-stone-500 dark:text-stone-400">
          Not the right account?{" "}
        </span>
        <button
          type="submit"
          name="decision"
          value="switch-account"
          className="rounded-md font-sans text-sm font-medium text-stone-900 underline underline-offset-2 transition-none hover:text-stone-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mizen-blue dark:text-stone-100 dark:hover:text-stone-300"
        >
          Use a different account
        </button>
      </form>
    </>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-stone-500 dark:text-stone-400">{label}</dt>
      <dd className="min-w-0 break-all font-medium text-stone-900 dark:text-stone-100 sm:text-right">
        {children}
      </dd>
    </div>
  );
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return items.join(" and ");
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}
