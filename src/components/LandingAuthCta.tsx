"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppAccess } from "@/hooks/useAppAccess";
import { accountsEnabled } from "@/lib/accounts";
import { cn } from "@/lib/utils";

type LandingAuthCtaProps = {
  onSignIn: () => void;
  className?: string;
  signedInLabel?: string;
};

/** Opens the app without an account, marking this browser as an app user. */
export function TryItNowButton({
  className,
  children = "Try it now",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const { enterApp } = useAppAccess();

  return (
    <Link
      href="/"
      prefetch={false}
      onClick={(event) => {
        event.preventDefault();
        enterApp();
        router.push("/");
        window.scrollTo({ top: 0 });
      }}
      className={className}
    >
      {children}
    </Link>
  );
}

export function LandingAuthCta({
  onSignIn,
  className,
  signedInLabel = "Open app",
}: LandingAuthCtaProps) {
  const { inApp, loading } = useAppAccess();

  if (loading) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-block h-8 w-[88px] rounded-lg bg-stone-100 dark:bg-stone-800",
          className
        )}
      />
    );
  }

  const ctaClassName = cn(
    "px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 font-sans text-sm font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-none",
    className
  );

  if (inApp) {
    return (
      <Link href="/" prefetch={false} className={ctaClassName}>
        {signedInLabel}
      </Link>
    );
  }

  if (!accountsEnabled) {
    return <TryItNowButton className={ctaClassName} />;
  }

  return (
    <button type="button" onClick={onSignIn} className={ctaClassName}>
      Sign in
    </button>
  );
}
