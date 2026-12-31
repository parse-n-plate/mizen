"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";
import {
  peekStickerArt,
  requestStickerArt,
  savedStickerArt,
  STICKER_STROKE_RATIO as STROKE_RATIO,
  stickerArtKey,
  stickerArtPadding,
  subscribeStickerArt,
} from "@/lib/sticker-art";
import { useReducedMotionSetting } from "@/hooks/useReducedMotionSetting";
import { cn } from "@/lib/utils";

/**
 * Brand icons scattered around the homepage note as die-cut stickers, in the
 * same style as the sunset X post: white outline baked per icon, soft blue
 * drop shadow, a tilt each, a staggered pop-in, then a gentle float.
 *
 * Purely decorative. Render inside a `relative` box the size of the note card.
 */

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
 * Desktop: scattered along both sides like the X post. Distances from the
 * card, sizes and tilts all vary, and a few brush its sides. Outward offsets
 * stay within the ~190px of room beside the card at 1060px.
 */
const WIDE: StickerPlacement[] = [
  // Left side
  { icon: "book", edge: "left", dx: -132, top: 4, dy: 10, size: 66, rotate: -12 },
  { icon: "whisk", edge: "left", dx: -46, top: 30, size: 58, rotate: -24 },
  { icon: "knife", edge: "left", dx: -118, top: 57, size: 74, rotate: 20 },
  { icon: "egg", edge: "left", dx: -24, top: 84, size: 50, rotate: -6 },
  // Right side
  { icon: "pot", edge: "right", dx: -70, top: 8, size: 80, rotate: 7 },
  { icon: "tomato", edge: "right", dx: -138, top: 33, size: 54, rotate: 10 },
  { icon: "rolling-pin", edge: "right", dx: -32, top: 56, size: 60, rotate: 26 },
  { icon: "saucepan", edge: "right", dx: -104, top: 81, size: 64, rotate: -10 },
];

/** Tablets: a loose ring, close in, as there is little room beside the text. */
const MEDIUM: StickerPlacement[] = [
  // Above
  { icon: "book", edge: "left", dx: 72, top: 4, size: 78, rotate: -12 },
  { icon: "whisk", edge: "left", dx: 222, top: -13, size: 78, rotate: 14 },
  { icon: "pot", edge: "right", dx: 196, top: -8, size: 92, rotate: 6 },
  { icon: "tomato", edge: "right", dx: 52, top: 9, size: 68, rotate: 12 },
  // Beside
  { icon: "knife", edge: "left", dx: 30, top: 52, size: 78, rotate: 18 },
  { icon: "rolling-pin", edge: "right", dx: 30, top: 50, size: 68, rotate: 24 },
  // Below
  { icon: "egg", edge: "left", dx: 116, top: 94, size: 66, rotate: -8 },
  { icon: "skillet-eggs", edge: "left", dx: 262, top: 111, size: 88, rotate: 6 },
  { icon: "saucepan", edge: "right", dx: 104, top: 96, size: 74, rotate: -10 },
];

/** Phones: the text fills the width, so they sit in an arc above it and another below. */
const SMALL: StickerPlacement[] = [
  // Above
  { icon: "book", edge: "left", dx: 26, top: -3, size: 52, rotate: -12 },
  { icon: "whisk", edge: "left", dx: 100, top: -21, size: 52, rotate: 14 },
  { icon: "pot", edge: "right", dx: 92, top: -7, size: 64, rotate: 6 },
  { icon: "tomato", edge: "right", dx: 12, top: 9, size: 46, rotate: 12 },
  // Below
  { icon: "saucepan", edge: "left", dx: 32, top: 101, size: 52, rotate: -10 },
  { icon: "egg", edge: "left", dx: 110, top: 123, size: 48, rotate: 8 },
  { icon: "rolling-pin", edge: "right", dx: 94, top: 116, size: 56, rotate: 22 },
  { icon: "knife", edge: "right", dx: 18, top: 97, size: 58, rotate: -14 },
];

/** One arrangement shows at a time, by screen width. */
const LAYOUTS = [
  { className: "hidden min-[1060px]:contents", placements: WIDE },
  { className: "hidden sm:max-[1060px]:contents", placements: MEDIUM },
  { className: "contents sm:hidden", placements: SMALL },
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
    () => savedStickerArt(key)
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
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={visible ? { opacity: 1, scale: 1, y: 0 } : undefined}
      transition={{
        duration: reduceMotion ? 0.2 : 0.5,
        ease: EASE_OUT,
        delay: reduceMotion ? 0 : 0.35 + index * 0.05,
        // Reduced motion only fades: the rest is in place before it shows.
        ...(reduceMotion && { scale: { duration: 0 }, y: { duration: 0 } }),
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
  const reduceMotion = useReducedMotionSetting();

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 z-10", className)}
    >
      {LAYOUTS.map(({ className: shown, placements }) => (
        <div key={shown} className={shown}>
          {placements.map((placement, i) => (
            <Sticker
              key={placement.icon}
              placement={placement}
              index={i}
              show={inView}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Loads a saved sticker ahead of showing it, and says whether it can be shown. */
async function loadSticker(icon: BrandIconId) {
  const src = savedStickerArt(stickerArtKey(BRAND_ICONS_BY_ID[icon].src, STROKE_RATIO));
  if (!src) return false;
  const image = new Image();
  image.src = src;
  return image.decode().then(
    () => true,
    () => false
  );
}

/**
 * An inline sticker that turns into others, one per click, then back. They all fit the first
 * one's space, so the line around it never moves. A small extra for the mouse and touch:
 * it sits in a heading's decorative copy, which screen readers and the keyboard skip.
 */
export function SwapSticker({
  icon,
  swaps,
  fit = 1,
  ...props
}: Omit<ComponentProps<typeof InlineSticker>, "label" | "onClick" | "artRef" | "children"> & {
  /** What it turns into, in order. Each needs a saved sticker. */
  swaps: BrandIconId[];
  /** Scales those down, for a first one with space around its artwork. */
  fit?: number;
}) {
  const reduceMotion = useReducedMotion();
  const icons = [icon, ...swaps];
  const [turn, setTurn] = useState(0);
  const loading = useRef(false);
  const next = icons[(turn + 1) % icons.length];
  const current = icons[turn % icons.length];

  async function swap() {
    if (loading.current) return;
    loading.current = true;
    const ready = await loadSticker(next);
    loading.current = false;
    if (!ready) return;
    setTurn(turn + 1);
    void loadSticker(icons[(turn + 2) % icons.length]);
  }

  return (
    <span
      onClick={swap}
      onPointerEnter={() => void loadSticker(next)}
      // Quick clicks would otherwise select the words beside it.
      onMouseDown={(event) => event.preventDefault()}
      className="cursor-pointer touch-manipulation"
    >
      <InlineSticker {...props} icon={icon}>
        <AnimatePresence initial={false}>
          <motion.img
            key={turn}
            alt=""
            src={savedStickerArt(stickerArtKey(BRAND_ICONS_BY_ID[current].src, STROKE_RATIO))}
            draggable={false}
            data-sticker={current}
            className="absolute inset-0 h-full w-full max-w-none select-none object-contain"
            style={{ filter: "drop-shadow(0 3px 6px rgb(12 74 120 / 0.2))" }}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: -28 }}
            animate={{ opacity: 1, scale: current === icon ? 1 : fit, rotate: 0 }}
            exit={{
              opacity: 0,
              ...(!reduceMotion && { scale: 0.7, rotate: 24 }),
              transition: { duration: 0.13, ease: "easeOut" },
            }}
            transition={
              reduceMotion
                ? { duration: 0.15, scale: { duration: 0 } }
                : { type: "spring", duration: 0.45, bounce: 0.4, opacity: { duration: 0.1 } }
            }
          />
        </AnimatePresence>
      </InlineSticker>
    </span>
  );
}

/**
 * One die-cut sticker set into a line of text, sized in `em` so it scales with
 * the heading around it. It sits still and wiggles on hover, like the hero's
 * book and pot.
 */
export function InlineSticker({
  icon: iconId,
  rotate = 0,
  size = 1,
  align = -0.3,
  gap = 0.04,
  outline = STROKE_RATIO * size,
  className,
  label,
  onClick,
  artRef,
  children,
}: {
  icon: BrandIconId;
  rotate?: number;
  /** Artwork height in em. */
  size?: number;
  /** vertical-align in em; negative sits lower. */
  align?: number;
  /** Horizontal margin on each side, in em. */
  gap?: number;
  /** White outline's width in em. Grows with the artwork unless set. */
  outline?: number;
  className?: string;
  /** What a click does, for screen readers. Set with `onClick`. */
  label?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** The artwork alone, to move it without moving the button. */
  artRef?: Ref<HTMLImageElement>;
  /** Shown in place of the artwork, in the same space. */
  children?: ReactNode;
}) {
  const reduceMotion = useReducedMotion();
  const icon = BRAND_ICONS_BY_ID[iconId];
  const strokeRatio = outline / size;
  const key = stickerArtKey(icon.src, strokeRatio);
  const art = useSyncExternalStore(
    subscribeStickerArt,
    () => peekStickerArt(key),
    () => savedStickerArt(key)
  );
  useEffect(() => {
    requestStickerArt(icon.src, strokeRatio);
  }, [icon.src, strokeRatio]);

  // The baked outline adds the same share of padding at any size.
  const pad = stickerArtPadding(strokeRatio, size);

  return (
    <motion.span
      aria-hidden={onClick ? undefined : true}
      // Never a tab stop itself. A clickable one has a button inside.
      tabIndex={-1}
      className={cn("inline-block", (onClick || children) && "relative", className)}
      style={{
        width: `${icon.aspect * size + pad * 2}em`,
        height: `${size + pad * 2}em`,
        verticalAlign: `${align}em`,
        marginInline: `${gap}em`,
        rotate,
      }}
      whileHover={{
        rotate: reduceMotion ? rotate : [rotate, rotate - 4, rotate + 4, rotate - 4, rotate],
        scale: 1.05,
        transition: {
          rotate: { duration: 0.6, ease: "easeInOut" },
          scale: { duration: 0.2, ease: "easeOut" },
        },
      }}
      whileTap={{ scale: 0.95 }}
    >
      {children ? (
        children
      ) : art ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={artRef}
          alt=""
          src={art}
          draggable={false}
          className="h-full w-full max-w-none select-none"
          style={{ filter: "drop-shadow(0 3px 6px rgb(12 74 120 / 0.2))" }}
        />
      ) : (
        // Plain artwork, in the same spot, until the outlined version is ready.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={artRef}
          alt=""
          src={icon.src}
          draggable={false}
          className="h-full w-full max-w-none select-none"
          style={{ padding: `${pad}em` }}
        />
      )}
      {onClick && (
        // Laid over the artwork, so a clickable sticker sits in the line like any other.
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="absolute -inset-1.5 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-current"
        />
      )}
    </motion.span>
  );
}
