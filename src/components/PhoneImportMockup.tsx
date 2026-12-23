"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * A phone showing a photo import: the camera frames a handwritten recipe card,
 * Mizen reads it, and the clean recipe appears. Loops while on screen; with
 * reduced motion it holds on the camera screen.
 */

type Stage = "camera" | "reading" | "recipe";

const STAGES: { stage: Stage; ms: number }[] = [
  { stage: "camera", ms: 2600 },
  { stage: "reading", ms: 1800 },
  { stage: "recipe", ms: 3600 },
];

const RECIPE_PHOTO = "/assets/homemade-white-bread-recipe.jpg";

const INGREDIENTS: { name: string; amount: string }[] = [
  { name: "Flour", amount: "6\u00bd\u20137 cups" },
  { name: "Sugar", amount: "3 tbsp" },
  { name: "Salt", amount: "1 tbsp" },
  { name: "Dry yeast", amount: "1 packet" },
  { name: "Lukewarm water", amount: "\u00bc cup" },
  { name: "Warm water", amount: "2 cups" },
  { name: "Shortening", amount: "2 tbsp" },
];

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
  const corner = "absolute size-6 border-white";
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
          <span className="rounded-full bg-black/45 px-3 py-1 font-sans text-[11px] font-medium text-white backdrop-blur">
            {reading ? "Reading recipe\u2026" : "Scan a recipe"}
          </span>
        </div>
      </div>
      {/* Camera controls */}
      <div className="flex h-[22%] items-center justify-center bg-black">
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full border-[3px] border-white/90",
            reading && "opacity-60"
          )}
        >
          <span className="size-11 rounded-full bg-white" />
        </span>
      </div>
    </div>
  );
}

function RecipeScreen() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-white px-5 pt-12 text-left dark:bg-stone-950">
      <p className="font-serif text-[22px] font-bold leading-tight text-stone-900 dark:text-stone-50">
        White Bread
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-sans text-[11px] text-stone-500 dark:bg-stone-800 dark:text-stone-400">
          From a photo
        </span>
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-sans text-[11px] text-stone-500 dark:bg-stone-800 dark:text-stone-400">
          Makes 2 loaves
        </span>
      </div>
      <div className="mt-4 flex gap-4 border-b border-stone-200 font-sans text-[12px] dark:border-stone-800">
        <span className="-mb-px border-b-2 border-stone-900 pb-1.5 font-semibold text-stone-900 dark:border-stone-100 dark:text-stone-100">
          Prep
        </span>
        <span className="pb-1.5 text-stone-400">Cook</span>
      </div>
      <p className="mt-3 font-sans text-[10px] font-medium uppercase tracking-wider text-stone-400">
        Ingredients
      </p>
      <ul className="mt-1.5">
        {INGREDIENTS.map((item, i) => (
          <motion.li
            key={item.name}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT, delay: 0.15 + i * 0.05 }}
            className="flex items-center gap-2.5 border-b border-stone-100 py-2 font-sans text-[12.5px] dark:border-stone-800"
          >
            <span className="size-3.5 shrink-0 rounded-[4px] border border-stone-300 dark:border-stone-600" />
            <span className="flex-1 text-stone-800 dark:text-stone-200">{item.name}</span>
            <span className="text-[11px] text-stone-400">{item.amount}</span>
          </motion.li>
        ))}
      </ul>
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
      <div className="relative h-full w-full overflow-hidden rounded-[36px] bg-black">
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
          className="absolute left-1/2 top-2.5 h-6 w-20 -translate-x-1/2 rounded-full bg-black"
        />
      </div>
    </div>
  );
}
