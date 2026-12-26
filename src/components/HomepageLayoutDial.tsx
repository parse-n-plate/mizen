"use client";

import { useEffect, useRef } from "react";
import { useDialKit } from "dialkit";
import {
  CLOSING_SECTION_DEFAULTS,
  type ClosingSectionConfig,
  type InlineStickerStyle,
} from "@/lib/homepage-layout";

function stickerControls(defaults: InlineStickerStyle) {
  return {
    size: [defaults.size, 0.5, 1.8, 0.05] as [number, number, number, number],
    align: [defaults.align, -0.8, 0.2, 0.02] as [number, number, number, number],
    gap: [defaults.gap, 0, 0.4, 0.01] as [number, number, number, number],
    rotate: [defaults.rotate, -30, 30, 1] as [number, number, number, number],
  };
}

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
  const { stickers, pan, tomato } = useDialKit("Closing section", {
    stickers: {
      type: "select",
      options: [
        { value: "scattered", label: "Scattered" },
        { value: "inline", label: "Inline" },
      ],
      default: CLOSING_SECTION_DEFAULTS.stickers,
    },
    pan: stickerControls(CLOSING_SECTION_DEFAULTS.pan),
    tomato: stickerControls(CLOSING_SECTION_DEFAULTS.tomato),
  });

  const onChangeRef = useRef(onConfigChange);
  useEffect(() => {
    onChangeRef.current = onConfigChange;
  });

  useEffect(() => {
    onChangeRef.current({
      stickers: stickers === "inline" ? "inline" : "scattered",
      pan: { size: pan.size, align: pan.align, gap: pan.gap, rotate: pan.rotate },
      tomato: {
        size: tomato.size,
        align: tomato.align,
        gap: tomato.gap,
        rotate: tomato.rotate,
      },
    });
  }, [
    stickers,
    pan.size,
    pan.align,
    pan.gap,
    pan.rotate,
    tomato.size,
    tomato.align,
    tomato.gap,
    tomato.rotate,
  ]);

  return null;
}
