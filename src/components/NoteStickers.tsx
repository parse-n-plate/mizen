"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";
import {
  peekStickerArt,
  requestStickerArt,
  stickerArtKey,
  stickerArtPadding,
  subscribeStickerArt,
} from "@/lib/sticker-art";
import { cn } from "@/lib/utils";

/**
 * Brand icons scattered around the homepage note as die-cut stickers, in the
 * same style as the sunset X post: white outline baked per icon, soft blue
 * drop shadow, a tilt each, a staggered pop-in, then a gentle float.
 *
 * Purely decorative. Render inside a `relative` box the size of the note card.
 */

/** Outline width ÷ artwork height, shared by every sticker so each icon bakes once. */
const STROKE_RATIO = 0.09;

/** Strong ease-out for the pop-in, matching the X post. */
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

type StickerPlacement = {
  icon: BrandIconId;
  /** Which card edge `dx` is measured from. */
  edge: "left" | "right";
  /** Sticker center in px from that edge; negative is outside the card. */
  dx: number;
  /** Sticker center as a % of card height, plus a px nudge. */
  top: number;
  dy?: number;
  /** Artwork height in px. */
  size: number;
  rotate: number;
};

/**
 * lg and up: scattered like the X post. Distances from the card, sizes and
 * tilts all vary; a few sit on the card's top and bottom edges or brush its
 * sides. Outward offsets stay within the ~176px of room beside the card at lg.
 */
const WIDE: StickerPlacement[] = [
  // On the top edge
  { icon: "fish", edge: "left", dx: 56, top: 0, dy: -26, size: 42, rotate: -10 },
  { icon: "tomato", edge: "right", dx: 168, top: 0, dy: -30, size: 44, rotate: 9 },
  // Left side
  { icon: "book", edge: "left", dx: -132, top: 3, dy: 10, size: 66, rotate: -12 },
  { icon: "whisk", edge: "left", dx: -46, top: 17, size: 56, rotate: -24 },
  { icon: "knife", edge: "left", dx: -118, top: 37, size: 74, rotate: 20 },
  { icon: "egg", edge: "left", dx: -14, top: 56, size: 46, rotate: -6 },
  { icon: "cutting-board", edge: "left", dx: -126, top: 72, size: 60, rotate: -8 },
  { icon: "measuring-cup", edge: "left", dx: -52, top: 91, size: 50, rotate: 10 },
  // Right side
  { icon: "pot", edge: "right", dx: -70, top: 7, size: 80, rotate: 7 },
  { icon: "egg-timer", edge: "right", dx: -142, top: 26, size: 54, rotate: 14 },
  { icon: "rolling-pin", edge: "right", dx: -28, top: 42, size: 58, rotate: 26 },
  { icon: "saucepan", edge: "right", dx: -124, top: 59, size: 60, rotate: -12 },
  { icon: "skillet-eggs", edge: "right", dx: -50, top: 78, size: 74, rotate: -6 },
  // On the bottom edge
  { icon: "wooden-spoon", edge: "right", dx: 140, top: 100, dy: 22, size: 54, rotate: 32 },
];

/** Below lg the card fills the width, so a few stickers peek over its corners. */
const COMPACT: StickerPlacement[] = [
  { icon: "book", edge: "left", dx: 26, top: 0, dy: -10, size: 40, rotate: -10 },
  { icon: "pot", edge: "right", dx: 20, top: 0, dy: -6, size: 50, rotate: 6 },
  { icon: "skillet-eggs", edge: "left", dx: 18, top: 100, dy: 2, size: 46, rotate: -8 },
  { icon: "tomato", edge: "right", dx: 14, top: 100, dy: 0, size: 38, rotate: 8 },
];

function Sticker({
  placement,
  index,
  show,
  reduceMotion,
}: {
  placement: StickerPlacement;
  index: number;
  show: boolean;
  reduceMotion: boolean;
}) {
  const icon = BRAND_ICONS_BY_ID[placement.icon];
  const key = stickerArtKey(icon.src, STROKE_RATIO);
  const art = useSyncExternalStore(
    subscribeStickerArt,
    () => peekStickerArt(key),
    () => undefined
  );
  useEffect(() => {
    requestStickerArt(icon.src, STROKE_RATIO);
  }, [icon.src]);

  const height = placement.size;
  const width = height * icon.aspect;
  const pad = stickerArtPadding(STROKE_RATIO, height);
  const boxWidth = width + pad * 2;
  const boxHeight = height + pad * 2;
  const visible = show && !!art;

  // Mirror dx on the right edge so negative always points away from the card.
  const centerX = placement.edge === "left" ? `${placement.dx}px` : `100% - ${placement.dx}px`;
  const style: CSSProperties = {
    left: `calc(${centerX} - ${boxWidth / 2}px)`,
    top: `calc(${placement.top}% + ${(placement.dy ?? 0) - boxHeight / 2}px)`,
    width: boxWidth,
    height: boxHeight,
  };

  return (
    <motion.div
      className="absolute"
      style={{ ...style, rotate: placement.rotate }}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 10 }}
      animate={visible ? { opacity: 1, scale: 1, y: 0 } : undefined}
      transition={{
        duration: reduceMotion ? 0.2 : 0.5,
        ease: EASE_OUT,
        delay: reduceMotion ? 0 : 0.35 + index * 0.05,
      }}
    >
      <div
        className="note-sticker-float h-full w-full"
        // Each sticker floats on its own phase so they never bob in unison.
        style={{ animationDelay: `${(-index * 0.618 * 3).toFixed(2)}s` }}
      >
        {art && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt=""
            src={art}
            draggable={false}
            className="h-full w-full max-w-none select-none"
            style={{ filter: "drop-shadow(0 3px 6px rgb(12 74 120 / 0.2))" }}
          />
        )}
      </div>
    </motion.div>
  );
}

export function NoteStickers({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 z-10", className)}
    >
      <div className="hidden lg:contents">
        {WIDE.map((placement, i) => (
          <Sticker
            key={placement.icon}
            placement={placement}
            index={i}
            show={inView}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
      <div className="contents lg:hidden">
        {COMPACT.map((placement, i) => (
          <Sticker
            key={placement.icon}
            placement={placement}
            index={i}
            show={inView}
            reduceMotion={reduceMotion}
          />
        ))}
      </div>
    </div>
  );
}
