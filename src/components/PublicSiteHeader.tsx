"use client";

import { useState } from "react";
import { PublicHeader } from "@/components/PublicPage";
import { LandingAuthCta } from "@/components/LandingAuthCta";
import { BetaAuthModal } from "@/components/BetaAuthModal";
import { accountsEnabled } from "@/lib/accounts";

export function PublicSiteHeader() {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <>
      <PublicHeader action={<LandingAuthCta onSignIn={() => setAuthOpen(true)} />} />
      {accountsEnabled && <BetaAuthModal open={authOpen} onOpenChange={setAuthOpen} />}
    </>
  );
}
