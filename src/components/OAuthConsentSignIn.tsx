"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

/**
 * Sign-in prompt for the assistant approval page. Signing in happens on this page, so the request
 * stays in the address bar; `returnTo` is carried by the emailed sign-in link.
 */
export function OAuthConsentSignIn({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  const [authOpen, setAuthOpen] = useState(false);
  const refreshed = useRef(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    // Password and dev sign-in finish without a navigation; re-render to show the approval screen.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" || !session || refreshed.current) return;
      refreshed.current = true;
      setAuthOpen(false);
      router.refresh();
    });
    return () => subscription.unsubscribe();
  }, [router]);

  return (
    <>
      <Button
        type="button"
        variant="primary-blue"
        size="lg"
        className="h-11 w-full transition-none"
        onClick={() => setAuthOpen(true)}
      >
        Sign in to continue
      </Button>
      <BetaAuthModal open={authOpen} onOpenChange={setAuthOpen} returnTo={returnTo} />
    </>
  );
}
