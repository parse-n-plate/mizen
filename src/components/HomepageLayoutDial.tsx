"use client";

import { useEffect, useRef } from "react";
import { useDialKit } from "dialkit";
import { CLOSING_SECTION_DEFAULTS, type ClosingSectionConfig } from "@/lib/homepage-layout";

/**
 * Compares layouts for the homepage's closing section. Loaded through the same
 * build-time-gated dynamic import as SunsetNoteMotionDial, so production
 * bundles never include it and always render the defaults.
 */
export default function HomepageLayoutDial({
  onConfigChange,
}: {
  onConfigChange: (config: ClosingSectionConfig) => void;
}) {
  const { stickers, inlineSize, inlineAlign, inlineGap } = useDialKit("Closing section", {
    stickers: {
      type: "select",
      options: [
        { value: "scattered", label: "Scattered" },
        { value: "inline", label: "Inline" },
      ],
      default: CLOSING_SECTION_DEFAULTS.stickers,
    },
    inlineSize: [CLOSING_SECTION_DEFAULTS.inlineSize, 0.5, 1.8, 0.05],
    inlineAlign: [CLOSING_SECTION_DEFAULTS.inlineAlign, -0.8, 0.2, 0.02],
    inlineGap: [CLOSING_SECTION_DEFAULTS.inlineGap, 0, 0.4, 0.01],
  });

  const onChangeRef = useRef(onConfigChange);
  useEffect(() => {
    onChangeRef.current = onConfigChange;
  });

  useEffect(() => {
    onChangeRef.current({
      stickers: stickers === "inline" ? "inline" : "scattered",
      inlineSize,
      inlineAlign,
      inlineGap,
    });
  }, [stickers, inlineSize, inlineAlign, inlineGap]);

  return null;
}
