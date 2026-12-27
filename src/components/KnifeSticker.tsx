"use client";

import { Fragment, useEffect, useRef, useState, type ComponentProps } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { cn } from "@/lib/utils";

/** Seconds from the click to the end, when the words are back in line. */
const DURATION = 1.7;
const FIRST_CUT = 0.28;
const CUT_GAP = 0.24;
/** When the words start sliding back together. */
const TIDY_UP = 1.3;

const cutTime = (cut: number) => FIRST_CUT + cut * CUT_GAP;
const at = (...seconds: number[]) => seconds.map((second) => second / DURATION);

/** One word's share of the phrase, from one cut to the next, with edges slanted like the blade. */
function sliceShape(cuts: number[], i: number) {
  const left = i === 0 ? "-12px" : `${cuts[i - 1] * 100}%`;
  const right = i === cuts.length ? "calc(100% + 12px)" : `${cuts[i] * 100}%`;
  const x = (edge: string, slant: number) => `calc(${edge} + ${slant}px)`;
  return `polygon(${x(left, 1)} -20%, ${x(right, 1)} -20%, ${x(right, -1)} 120%, ${x(left, -1)} 120%)`;
}

/** Easter egg: the knife sticker. A click chops the phrase beside it into words, which then tidy themselves up. */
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
  // Where the cuts fall while it chops, as shares of the phrase's width.
  const [cuts, setCuts] = useState<number[] | null>(null);
  const words = text.split(" ");
  const knifeRef = useRef<HTMLImageElement>(null);
  const phraseRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!cuts) return;
    const timer = setTimeout(() => setCuts(null), DURATION * 1000);
    return () => clearTimeout(timer);
  }, [cuts]);

  function chop() {
    const knife = knifeRef.current;
    const phrase = phraseRef.current;
    if (cuts || !knife || !phrase) return;

    // Cut in the middle of each space.
    const over = phrase.getBoundingClientRect();
    const boxes = [...phrase.querySelectorAll("[data-word]")].map((el) =>
      el.getBoundingClientRect()
    );
    const edges = boxes.slice(1).map((box, i) => (boxes[i].right + box.left) / 2);
    setCuts(edges.map((edge) => (edge - over.left) / (over.width || 1)));
    if (reduceMotion) return;

    const from = knife.getBoundingClientRect();
    // The sticker is tilted, so turn on-screen distances into its own directions.
    const tilt = (-rotate * Math.PI) / 180;
    const path = { x: [0], y: [0], rotate: [0], times: [0] };
    const go = (x: number, y: number, turn: number, second: number) => {
      path.x.push(x * Math.cos(tilt) - y * Math.sin(tilt));
      path.y.push(x * Math.sin(tilt) + y * Math.cos(tilt));
      path.rotate.push(turn);
      path.times.push(second / DURATION);
    };
    const knifeCenter = from.left + from.width / 2;
    edges.forEach((edge, cut) => {
      go(edge - knifeCenter, -16, -14, cutTime(cut) - 0.09);
      go(edge - knifeCenter, 1, 14, cutTime(cut));
    });
    const lastCut = cutTime(edges.length - 1);
    go(over.right - knifeCenter, -14, -10, lastCut + 0.14);
    go(0, 0, 0, lastCut + 0.55);
    go(0, 0, 0, DURATION);
    const { times, ...keyframes } = path;
    animate(knife, keyframes, { duration: DURATION, times, ease: "easeInOut" });
  }

  const marked = words.map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span data-word>{word}</span>
    </Fragment>
  ));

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
      <span ref={phraseRef} className="relative inline-block">
        <span className={cuts ? "opacity-0" : undefined}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={linkClassName}>
              {marked}
            </a>
          ) : (
            marked
          )}
        </span>
        {cuts &&
          words.map((word, i) => {
            // The last word comes loose with the cut before it.
            const cut = cutTime(Math.min(i, cuts.length - 1));
            // Mostly to the left, so the last one stays clear of the next word.
            const apart = (i - words.length + 1.6) * 3;
            const drop = reduceMotion ? 0 : i % 2 ? -4 : 2;
            const turn = reduceMotion ? 0 : i % 2 ? 8 : -5;
            const hop = reduceMotion ? 0 : -14;
            const middle = ((cuts[i - 1] ?? 0) + (cuts[i] ?? 1)) / 2;
            return (
              <motion.span
                key={i}
                aria-hidden
                data-slice={word}
                className="pointer-events-none absolute inset-0"
                style={{ clipPath: sliceShape(cuts, i), originX: middle }}
                animate={{
                  x: [0, 0, apart / 2, apart, apart, 0],
                  y: [0, 0, hop, drop, drop, 0],
                  rotate: [0, 0, turn / 2, turn, turn, 0],
                }}
                transition={{
                  duration: DURATION,
                  times: at(0, cut, cut + 0.13, cut + 0.3, TIDY_UP, DURATION),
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
