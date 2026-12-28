"use client";

import { usePathname } from "next/navigation";
import { DialRoot } from "dialkit";

/** The floating tuning panel. The illustration maker has its own, built into the page. */
export function FloatingDials() {
  if (usePathname() === "/illustration-maker") return null;
  return <DialRoot position="bottom-right" productionEnabled />;
}
