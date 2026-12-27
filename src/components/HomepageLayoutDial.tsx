"use client";

import { useEffect, useRef } from "react";
import { useDialKit } from "dialkit";
import {
  ABOUT_LAYOUTS,
  ABOUT_SIGNOFFS,
  CLOSING_SECTION_DEFAULTS,
  EXAMPLES_LAYOUTS,
  FEATURES_LAYOUTS,
  HERO_DIRECTIONS,
  HOMEPAGE_DRAFT_DEFAULTS,
  HOMEPAGE_FLOWS,
  type ClosingSectionConfig,
  type HomepageDraftConfig,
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
 * Compares homepage layouts and draft sections. Loaded through the same
 * build-time-gated dynamic import as SunsetNoteMotionDial, so production
 * bundles never include it and always render the defaults.
 */
export default function HomepageLayoutDial({
  onConfigChange,
  onDraftChange,
}: {
  onConfigChange: (config: ClosingSectionConfig) => void;
  onDraftChange: (config: HomepageDraftConfig) => void;
}) {
  const {
    flow,
    hero,
    features,
    homeCooks,
    examples,
    assistant,
    pictureBackgrounds,
    about,
    signoff,
  } = useDialKit("Homepage drafts", {
    flow: {
      type: "select",
      options: [
        { value: "current", label: "Current" },
        { value: "recipe", label: "A: Follow one recipe" },
        { value: "keep", label: "B: Save, keep, cook" },
        { value: "short", label: "D: Short" },
        { value: "steps", label: "D2: Short, three sections" },
      ],
      default: HOMEPAGE_DRAFT_DEFAULTS.flow,
    },
    hero: {
      type: "select",
      options: [
        { value: "current", label: "Current" },
        { value: "sky", label: "1: Sky" },
        { value: "cook", label: "1b: Sky, prep to cook" },
        { value: "devices", label: "1c: Sky, window and phone" },
        { value: "cards", label: "1d: Sky, three cards" },
        { value: "books", label: "1e: Sky, three books" },
        { value: "paste", label: "2: Paste a link" },
        { value: "phones", label: "3: Three phones" },
      ],
      default: HOMEPAGE_DRAFT_DEFAULTS.hero,
    },
    features: {
      type: "select",
      options: [
        { value: "board", label: "Board" },
        { value: "static", label: "Static" },
        { value: "expand", label: "A: Expand" },
        { value: "focus", label: "B: Focus" },
        { value: "swipe", label: "C: Side scroll" },
        { value: "more", label: "D: Show more (phone)" },
      ],
      default: HOMEPAGE_DRAFT_DEFAULTS.features,
    },
    homeCooks: HOMEPAGE_DRAFT_DEFAULTS.homeCooks,
    examples: {
      type: "select",
      options: [
        { value: "off", label: "Off" },
        { value: "carousel", label: "Carousel" },
        { value: "grid", label: "A: Drifting grid" },
        { value: "rows", label: "B: Opposite rows" },
        { value: "wall", label: "C: Tall cards" },
      ],
      default: HOMEPAGE_DRAFT_DEFAULTS.examples,
    },
    assistant: HOMEPAGE_DRAFT_DEFAULTS.assistant,
    pictureBackgrounds: HOMEPAGE_DRAFT_DEFAULTS.pictureBackgrounds,
    about: {
      type: "select",
      options: [
        { value: "current", label: "Current" },
        { value: "simple", label: "A: Simple" },
      ],
      default: HOMEPAGE_DRAFT_DEFAULTS.about,
    },
    signoff: {
      type: "select",
      options: [
        { value: "pen", label: "A: Two pens" },
        { value: "formal", label: "B: Formal" },
        { value: "note", label: "C: One note" },
      ],
      default: HOMEPAGE_DRAFT_DEFAULTS.signoff,
    },
  });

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
  const onDraftRef = useRef(onDraftChange);
  useEffect(() => {
    onChangeRef.current = onConfigChange;
    onDraftRef.current = onDraftChange;
  });

  useEffect(() => {
    onDraftRef.current({
      flow: HOMEPAGE_FLOWS.find((option) => option === flow) ?? HOMEPAGE_DRAFT_DEFAULTS.flow,
      hero: HERO_DIRECTIONS.find((direction) => direction === hero) ?? HOMEPAGE_DRAFT_DEFAULTS.hero,
      features:
        FEATURES_LAYOUTS.find((layout) => layout === features) ?? HOMEPAGE_DRAFT_DEFAULTS.features,
      homeCooks,
      examples:
        EXAMPLES_LAYOUTS.find((layout) => layout === examples) ?? HOMEPAGE_DRAFT_DEFAULTS.examples,
      assistant,
      pictureBackgrounds,
      about: ABOUT_LAYOUTS.find((layout) => layout === about) ?? HOMEPAGE_DRAFT_DEFAULTS.about,
      signoff: ABOUT_SIGNOFFS.find((type) => type === signoff) ?? HOMEPAGE_DRAFT_DEFAULTS.signoff,
    });
  }, [flow, hero, features, homeCooks, examples, assistant, pictureBackgrounds, about, signoff]);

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
