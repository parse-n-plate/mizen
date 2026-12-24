"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import Ruler from "@solar-icons/react/csr/tools/Ruler";
import { ServingsIcon } from "@/components/ServingsIcon";
import { cn } from "@/lib/utils";

/**
 * A phone showing a photo import: the camera frames a handwritten recipe card,
 * Mizen reads it, and the clean recipe appears. Loops while on screen; with
 * reduced motion it holds on the camera screen.
 */

type Stage = "camera" | "reading" | "recipe";

const STAGES: { stage: Stage; ms: number }[] = [
  // Just long enough to register the card; the shutter and the scan start together.
  { stage: "camera", ms: 900 },
  { stage: "reading", ms: 1800 },
  { stage: "recipe", ms: 3600 },
];

const RECIPE_PHOTO = "/assets/homemade-white-bread-recipe.jpg";

const INGREDIENTS: { name: string; amount: string }[] = [
  { name: "Flour", amount: "6\u00bd\u20137 cups" },
  { name: "Sugar", amount: "3 tbsp" },
  { name: "Salt", amount: "1 tbsp" },
  { name: "Dry Yeast", amount: "1 packet" },
  { name: "Lukewarm Water", amount: "\u00bc cup" },
  { name: "Warm Water", amount: "2 cups" },
  { name: "Shortening", amount: "2 tbsp" },
];

// Phone hardware and camera UI use literal #000/#fff: the theme inverts
// `white`/`black` in dark mode, and a camera looks the same in either theme.

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

function useStageLoop(active: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % STAGES.length),
      STAGES[index].ms
    );
    return () => window.clearTimeout(timer);
  }, [active, index]);
  return STAGES[index].stage;
}

function CornerBrackets() {
  const corner = "absolute size-6 border-[#fff]";
  return (
    <div aria-hidden className="pointer-events-none absolute inset-[14%_10%]">
      <span className={cn(corner, "left-0 top-0 rounded-tl-lg border-l-[3px] border-t-[3px]")} />
      <span className={cn(corner, "right-0 top-0 rounded-tr-lg border-r-[3px] border-t-[3px]")} />
      <span className={cn(corner, "bottom-0 left-0 rounded-bl-lg border-b-[3px] border-l-[3px]")} />
      <span
        className={cn(corner, "bottom-0 right-0 rounded-br-lg border-b-[3px] border-r-[3px]")}
      />
    </div>
  );
}

function CameraScreen({ reading, reduceMotion }: { reading: boolean; reduceMotion: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#2a2623]">
      {/* The "table" with the recipe card on it, as seen through the camera. */}
      <div className="relative flex-1 overflow-hidden bg-[radial-gradient(120%_80%_at_50%_40%,#6b5a4a,#2a2623)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={RECIPE_PHOTO}
          alt=""
          draggable={false}
          className="absolute left-1/2 top-[44%] w-[128%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[-4deg] rounded-sm shadow-[0_18px_40px_rgb(0_0_0/0.45)]"
        />
        <CornerBrackets />
        {reading && !reduceMotion && (
          <motion.div
            aria-hidden
            className="absolute inset-x-[10%] h-16 bg-gradient-to-b from-transparent via-[var(--color-blue,#2f8fe8)]/35 to-transparent"
            initial={{ top: "10%" }}
            animate={{ top: ["10%", "72%", "10%"] }}
            transition={{ duration: 1.8, ease: "easeInOut" }}
          />
        )}
        <div className="absolute inset-x-0 top-11 flex justify-center">
          <span className="rounded-full bg-[#000]/45 px-3 py-1 font-sans text-[11px] font-medium text-[#fff] backdrop-blur">
            {reading ? "Reading recipe\u2026" : "Scan a recipe"}
          </span>
        </div>
      </div>
      {/* Camera controls */}
      <div className="flex h-[22%] items-center justify-center bg-[#000]">
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full border-[3px] border-[#fff]/90",
            reading && "opacity-60"
          )}
        >
          <motion.span
            className="size-11 rounded-full bg-[#fff]"
            animate={reading && !reduceMotion ? { scale: [1, 0.84, 1] } : { scale: 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </span>
      </div>
    </div>
  );
}

/** Width of the production mobile layout the recipe screen is drawn at. */
const PHONE_LAYOUT_WIDTH = 390;

/** Scale factor that fits a 390px-wide layout into the element's current width. */
function useFitScale<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ scale: 260 / PHONE_LAYOUT_WIDTH, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const scale = el.clientWidth / PHONE_LAYOUT_WIDTH;
      setSize({ scale, height: el.clientHeight / scale });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, ...size };
}

const HEART_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

/**
 * The production mobile recipe page (`/recipe` at 390px), drawn with the same
 * classes and scaled to fit the phone. Simplified: no summary line and no
 * overflow menu button.
 */
function RecipeScreen() {
  const { ref, scale, height } = useFitScale<HTMLDivElement>();

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden bg-[#fafaf9] dark:bg-[#1c1918]">
      <div
        className="relative origin-top-left text-left"
        style={{
          width: PHONE_LAYOUT_WIDTH,
          height: height || undefined,
          transform: `scale(${scale})`,
        }}
      >
        <div className="px-6 pt-[62px]">
          {/* Top bar: back, units, servings, favorite */}
          <div className="-ml-1 mb-3.5 flex min-w-0 items-center gap-2">
            <span className="-my-1 -ml-3.5 inline-flex h-11 w-11 shrink-0 items-center justify-center text-[var(--color-text-muted)]">
              <AltArrowLeft className="size-4" />
            </span>
            <div className="ml-auto flex items-center gap-1 text-stone-400 dark:text-stone-500">
              <span className="inline-flex h-9 w-9 items-center justify-center">
                <Ruler size={18} aria-hidden="true" />
              </span>
              <span className="inline-flex h-9 w-9 items-center justify-center">
                <ServingsIcon className="h-[18px] w-[18px]" />
              </span>
              <span className="inline-flex h-9 w-9 items-center justify-center text-[var(--color-text-muted)]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d={HEART_PATH} />
                </svg>
              </span>
            </div>
          </div>

          <p className="font-serif text-3xl font-bold leading-tight tracking-tight text-[var(--color-text-heading)]">
            White Bread
          </p>
          <p className="mt-2.5 flex items-center gap-1.5 font-sans text-sm">
            <ServingsIcon className="h-3.5 w-3.5 text-stone-400 dark:text-stone-500" />
            <span>
              <span className="text-stone-400 dark:text-stone-500">Serves</span>{" "}
              <span className="font-medium tabular-nums text-stone-600 dark:text-stone-300">2</span>
            </span>
          </p>

          <p className="mb-4 mt-5 font-sans text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Ingredients
          </p>
          <div className="flex items-center gap-3 py-2.5 font-sans">
            <span className="text-base font-semibold text-[var(--color-text-heading)]">Dough</span>
            <ChevronDown className="size-4 text-[var(--color-text-muted)]" aria-hidden="true" />
          </div>
          <ul>
            {INGREDIENTS.map((item, i) => (
              <motion.li
                key={item.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.15 + i * 0.05 }}
                className="relative flex items-center gap-3 py-[14px] font-sans"
              >
                <span className="size-5 shrink-0 -translate-y-px rounded-[4px] border-[1.5px] border-[var(--color-gray-light)] dark:border-stone-600" />
                <span className="flex min-w-0 flex-1 items-baseline justify-between">
                  <span className="min-w-0 text-base font-medium capitalize text-stone-800 dark:text-stone-200">
                    {item.name}
                  </span>
                  <span className="ml-3 shrink-0 text-sm tabular-nums text-stone-500 dark:text-stone-400">
                    {item.amount}
                  </span>
                </span>
                {i < INGREDIENTS.length - 1 && (
                  <span className="absolute bottom-0 left-[30px] right-0 h-px bg-stone-100 dark:bg-stone-800" />
                )}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Floating Prep / Cook bar, with the fade that sits behind it */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/90 via-white/45 to-transparent dark:from-stone-950/80 dark:via-stone-950/35" />
        <div className="absolute inset-x-0 bottom-0 flex justify-center px-4 pb-8 pt-3">
          <div className="rounded-full border border-[var(--color-border-light)]/80 bg-[var(--color-surface)]/95 p-1.5 shadow-[0_12px_34px_rgba(0,0,0,0.08)] dark:border-stone-700 dark:bg-stone-900/95">
            <div className="flex items-center justify-center gap-1 rounded-full p-1">
              <span className="inline-flex h-12 min-w-[5.75rem] items-center justify-center gap-1.5 rounded-full bg-stone-100 px-4 font-sans text-xs font-semibold text-[var(--color-text-heading)] shadow-[inset_0_0_0_1px_rgba(41,37,36,0.025)] dark:bg-stone-800 dark:text-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/icon-prep.png" alt="" className="h-6 w-6" />
                Prep
              </span>
              <span className="inline-flex h-12 min-w-[5.75rem] items-center justify-center gap-1.5 rounded-full px-4 font-sans text-xs font-semibold text-[var(--color-text-muted)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/icon-cook.svg" alt="" className="h-6 w-6" />
                Cook
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhoneImportMockup({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduceMotion = useReducedMotion() ?? false;
  const stage = useStageLoop(inView && !reduceMotion);

  return (
    <div
      ref={ref}
      role="img"
      aria-label="A phone taking a photo of a handwritten recipe card, then showing it as a clean Mizen recipe"
      className={cn(
        "relative aspect-[9/19] w-[min(280px,72vw)] rounded-[46px] bg-stone-900 p-[10px] shadow-[0_30px_70px_-20px_rgb(0_0_0/0.35)] dark:bg-stone-800",
        className
      )}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-[#000]">
        <AnimatePresence initial={false} mode="popLayout">
          {stage === "recipe" ? (
            <motion.div
              key="recipe"
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
            >
              <RecipeScreen />
            </motion.div>
          ) : (
            <motion.div
              key="camera"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
            >
              <CameraScreen reading={stage === "reading"} reduceMotion={reduceMotion} />
            </motion.div>
          )}
        </AnimatePresence>
        {/* Dynamic island */}
        <div
          aria-hidden
          className="absolute left-1/2 top-2.5 h-6 w-20 -translate-x-1/2 rounded-full bg-[#000]"
        />
      </div>
    </div>
  );
}
