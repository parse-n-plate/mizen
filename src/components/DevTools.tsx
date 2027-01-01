"use client";

import dynamic from "next/dynamic";
import { developerFeedbackToolsEnabled } from "@/lib/features";

// Both conditions are inlined at build time, so production builds drop these imports and
// visitors never download the tools.
const Agentation =
  process.env.NODE_ENV === "development" && developerFeedbackToolsEnabled
    ? dynamic(() => import("agentation").then((module) => module.Agentation), { ssr: false })
    : null;
const DialPanel =
  (process.env.NODE_ENV === "development" || process.env.MIZEN_MOTION_TUNING === "true") &&
  developerFeedbackToolsEnabled
    ? dynamic(() => import("@/components/DialPanel"), { ssr: false })
    : null;

/** Feedback and tuning tools for local development, and the tuning panel on preview builds. */
export function DevTools() {
  return (
    <>
      {Agentation && <Agentation endpoint="http://localhost:4747" />}
      {DialPanel && <DialPanel />}
    </>
  );
}
