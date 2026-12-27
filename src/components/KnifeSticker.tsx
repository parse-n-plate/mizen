"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { cn } from "@/lib/utils";

const SLICES = 5;
/** Seconds from the click to the end, when the words are whole again. */
const DURATION = 1.9;
const FIRST_CUT = 0.26;
const CUT_GAP = 0.15;
const LAST_CUT = FIRST_CUT + CUT_GAP * (SLICES - 2);
/** When the slices start sliding back together. */
const TIDY_UP = 1.5;

const at = (...seconds: number[]) => seconds.map((second) => second / DURATION);

/** Slice `i` of the words, with edges slanted like the blade. */
function sliceShape(i: number) {
  const left = i === 0 ? "-12px" : `${(i / SLICES) * 100}%`;
  const right = i === SLICES - 1 ? "calc(100% + 12px)" : `${((i + 1) / SLICES) * 100}%`;
  const x = (edge: string, slant: number) => `calc(${edge} + ${slant}px)`;
  return `polygon(${x(left, 2)} -20%, ${x(right, 2)} -20%, ${x(right, -2)} 120%, ${x(left, -2)} 120%)`;
}

/** Easter egg: the knife sticker. A click chops the words beside it, which then tidy themselves up. */
export function KnifeSticker({
  text,
  href,
  linkClassName,
  rotate = 0,
  className,
  ...props
}: Omit<ComponentProps<typeof InlineSticker>, "icon"> & {
  text: string;
  href?: string;
  linkClassName: string;
}) {
  const reduceMotion = useReducedMotion();
  const [chopping, setChopping] = useState(false);
  const knifeRef = useRef<HTMLImageElement>(null);
  const wordsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!chopping) return;
    const timer = setTimeout(() => setChopping(false), DURATION * 1000);
    return () => clearTimeout(timer);
  }, [chopping]);

  function chop() {
    if (chopping) return;
    setChopping(true);
    const knife = knifeRef.current;
    const words = wordsRef.current;
    if (reduceMotion || !knife || !words) return;

    const from = knife.getBoundingClientRect();
    const over = words.getBoundingClientRect();
    // The sticker is tilted, so turn on-screen distances into its own directions.
    const tilt = (-rotate * Math.PI) / 180;
    const path = { x: [0], y: [0], rotate: [0], times: [0] };
    const go = (x: number, y: number, turn: number, second: number) => {
      path.x.push(x * Math.cos(tilt) - y * Math.sin(tilt));
      path.y.push(x * Math.sin(tilt) + y * Math.cos(tilt));
      path.rotate.push(turn);
      path.times.push(second / DURATION);
    };
    for (let cut = 1; cut < SLICES; cut++) {
      const x = over.left + (cut / SLICES) * over.width - (from.left + from.width / 2);
      const second = FIRST_CUT + (cut - 1) * CUT_GAP;
      go(x, -15, -14, second - 0.07);
      go(x, 1, 14, second);
    }
    go(over.right - from.left - from.width / 2, -14, -10, LAST_CUT + 0.12);
    go(0, 0, 0, LAST_CUT + 0.5);
    go(0, 0, 0, DURATION);
    const { times, ...keyframes } = path;
    animate(knife, keyframes, { duration: DURATION, times, ease: "easeInOut" });
  }

  return (
    <>
      <InlineSticker
        {...props}
        rotate={rotate}
        icon="knife"
        artRef={knifeRef}
        // Above the words while it cuts them.
        className={cn("z-10", className)}
        label={`Chop up \u201c${text}\u201d`}
        onClick={chop}
      />{" "}
      <span ref={wordsRef} className="relative inline-block">
        <span className={chopping ? "opacity-0" : undefined}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
              {text}
            </a>
          ) : (
            text
          )}
        </span>
        {chopping &&
          Array.from({ length: SLICES }, (_, i) => {
            // The last slice comes loose with the cut before it.
            const cut = FIRST_CUT + Math.min(i, SLICES - 2) * CUT_GAP;
            // Mostly to the left, so the last one stays clear of the next word.
            const apart = (i - 3) * 1.9;
            const drop = reduceMotion ? 0 : i % 2 ? -3 : 2;
            const turn = reduceMotion ? 0 : i % 2 ? 7 : -6;
            const hop = reduceMotion ? 0 : -13;
            return (
              <motion.span
                key={i}
                aria-hidden
                data-slice
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: sliceShape(i), originX: (i + 0.5) / SLICES }}
                animate={{
                  x: [0, 0, apart / 2, apart, apart, 0],
                  y: [0, 0, hop, drop, drop, 0],
                  rotate: [0, 0, turn / 2, turn, turn, 0],
                }}
                transition={{
                  duration: DURATION,
                  times: at(0, cut, cut + 0.11, cut + 0.26, TIDY_UP, DURATION),
                  ease: ["linear", "easeOut", "easeIn", "linear", "backOut"],
                }}
              >
                <span className={href ? linkClassName : undefined}>{text}</span>
              </motion.span>
            );
          })}
      </span>
    </>
  );
}
