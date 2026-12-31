"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useDialKit } from "dialkit";
import type { CardLook, RecipesLayout } from "@/components/homepage/ExampleRecipesSection";
import { NOTE_ENTRANCE_DEFAULTS, type NoteEntranceConfig } from "@/lib/sunset-note-motion";

/**
 * Tuning panel for the homepage, shown in local dev and on Vercel preview/staging
 * builds. It is loaded through a build-time-gated dynamic import in ProductHomepage,
 * so it is not part of production bundles. Every default is what ships.
 */
export default function HomepageDial({
  pageRef,
  onReplay,
  onSpeedChange,
  onNoteChange,
  onRecipesLayoutChange,
  onCardLookChange,
}: {
  /** The page's root, which the layout controls set variables on. */
  pageRef: RefObject<HTMLElement | null>;
  /** Starts every animation over, as a fresh load would. */
  onReplay: () => void;
  onSpeedChange: (speed: number) => void;
  onNoteChange: (config: NoteEntranceConfig) => void;
  onRecipesLayoutChange: (layout: RecipesLayout) => void;
  onCardLookChange: (look: CardLook) => void;
}) {
  const {
    recipes,
    cardRow,
    motion,
    pictures,
    layout,
    note,
    window: heroWindow,
  } = useDialKit(
    "Homepage",
    {
      replayFromTop: { type: "action", label: "Replay from top" },
      replayHere: { type: "action", label: "Replay here" },
      recipes: {
        type: "select",
        options: [
          { value: "carousel", label: "Carousel" },
          { value: "cards", label: "Card row" },
        ],
        default: "carousel",
      },
      // How the card row's cards look. The carousel ignores it.
      cardRow: {
        type: "select",
        options: [
          { value: "pattern", label: "Pattern" },
          { value: "picture", label: "Picture" },
        ],
        default: "pattern",
      },
      motion: {
        _collapsed: true,
        speed: [1, 0.1, 2, 0.1],
        recipeWallSeconds: [58, 15, 120, 1],
      },
      // The colored grounds behind the save, prep and cook pictures.
      pictures: { _collapsed: true, background: true },
      layout: {
        _collapsed: true,
        sectionSpacing: [1, 0.5, 1.5, 0.05],
        headingSize: [1, 0.75, 1.5, 0.05],
      },
      // The recipe window in the hero, sized in px.
      window: {
        _collapsed: true,
        cornerRadius: [16, 0, 40, 1],
        barHeight: [40, 24, 64, 1],
        barLine: false,
        colorLights: false,
        lightSize: [12, 6, 18, 1],
        lightGap: [8, 2, 16, 1],
        lightInset: [16, 6, 40, 1],
      },
      note: {
        _collapsed: true,
        distance: [NOTE_ENTRANCE_DEFAULTS.distance, 0, 64, 1],
        duration: [NOTE_ENTRANCE_DEFAULTS.duration, 120, 1200, 10],
        delay: [NOTE_ENTRANCE_DEFAULTS.delay, 0, 500, 10],
      },
    },
    {
      id: "homepage",
      onAction: (action) => {
        if (action === "replayFromTop") window.scrollTo({ top: 0, behavior: "instant" });
        onReplay();
      },
    }
  );

  const callbacks = useRef({
    onSpeedChange,
    onNoteChange,
    onRecipesLayoutChange,
    onCardLookChange,
  });
  useEffect(() => {
    callbacks.current = {
      onSpeedChange,
      onNoteChange,
      onRecipesLayoutChange,
      onCardLookChange,
    };
  });

  useEffect(() => {
    callbacks.current.onRecipesLayoutChange(recipes as RecipesLayout);
  }, [recipes]);
  useEffect(() => {
    callbacks.current.onCardLookChange(cardRow as CardLook);
  }, [cardRow]);

  const { distance, duration, delay } = note;
  useEffect(() => {
    callbacks.current.onNoteChange({ ...NOTE_ENTRANCE_DEFAULTS, distance, duration, delay });
  }, [distance, duration, delay]);

  const { sectionSpacing, headingSize } = layout;
  const { speed, recipeWallSeconds } = motion;
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    page.style.setProperty("--home-spacing", String(sectionSpacing));
    page.style.setProperty("--home-heading", String(headingSize));
    page.style.setProperty("--home-wall-time", `${recipeWallSeconds}s`);
  }, [pageRef, sectionSpacing, headingSize, recipeWallSeconds]);

  const { cornerRadius, barHeight, barLine, colorLights, lightSize, lightGap, lightInset } =
    heroWindow;
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    page.style.setProperty("--home-window-radius", `${cornerRadius}px`);
    page.style.setProperty("--home-window-bar", `${barHeight}px`);
    page.style.setProperty("--home-window-line", barLine ? "1px" : "0");
    page.style.setProperty("--home-window-light", `${lightSize}px`);
    page.style.setProperty("--home-window-gap", `${lightGap}px`);
    page.style.setProperty("--home-window-inset", `${lightInset}px`);
    if (colorLights) page.setAttribute("data-window-lights", "color");
    else page.removeAttribute("data-window-lights");
  }, [pageRef, cornerRadius, barHeight, barLine, colorLights, lightSize, lightGap, lightInset]);

  const { background } = pictures;
  useEffect(() => {
    if (background) pageRef.current?.removeAttribute("data-pictures");
    else pageRef.current?.setAttribute("data-pictures", "plain");
  }, [pageRef, background]);

  // The demos' own timers follow `speed`. CSS transitions and other browser animations
  // don't know about it, so each one is set to the same rate as it starts.
  useEffect(() => {
    callbacks.current.onSpeedChange(speed);
    const setRates = () => {
      for (const animation of document.getAnimations()) {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        // The recipe wall sets its own, to slow down under the mouse.
        if (target?.classList.contains("hd-track")) continue;
        if (animation.playbackRate !== speed && pageRef.current?.contains(target ?? null)) {
          animation.playbackRate = speed;
        }
      }
    };
    setRates();
    if (speed === 1) return;
    let frame = requestAnimationFrame(function tick() {
      setRates();
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [pageRef, speed]);

  return null;
}
