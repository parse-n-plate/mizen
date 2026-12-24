"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Caret, FoodIcon, Shot, Surface, type Food } from "@/components/FeatureThumbnails";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import { ASSISTANT_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

const { saved, ask, reply, results } = ASSISTANT_COPY.demo;
const WORDS = reply.split(" ");
const EASE = [0.25, 0.8, 0.25, 1] as const;

/** One step per letter typed, then send, search, answer, one per word, and the recipes. */
const TYPED = ask.length;
const SENT = TYPED + 1;
const SEARCHING = SENT + 1;
const ANSWER = SEARCHING + 1;
const RECIPES = ANSWER + WORDS.length + 1;

const BEATS = (() => {
  const beats: number[] = [];
  let at = 1100;
  for (let i = 0; i < TYPED; i++) beats.push((at += 34));
  beats.push((at += 450)); // send
  beats.push((at += 450)); // search
  beats.push((at += 1300)); // answer
  for (let i = 0; i < WORDS.length; i++) beats.push((at += 48));
  beats.push((at += 250)); // recipes
  return beats;
})();

/**
 * An assistant chat finding dinner in someone's Mizen recipes. Drawn as a plain
 * chat window, since any assistant that supports connectors would do.
 */
export function AssistantShot({ className }: { className?: string }) {
  return (
    <Shot beats={BEATS} fade={false} className={className}>
      {(step) => <Chat step={step} />}
    </Shot>
  );
}

function Chat({ step }: { step: number }) {
  const sent = step >= SENT;
  const draft = sent ? "" : ask.slice(0, step);
  return (
    <Surface className="inset-x-4 top-7 flex h-[calc(100%-1.75rem+40px)] flex-col sm:inset-x-10 sm:top-9">
      <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-stone-100 px-4 dark:border-stone-800">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2.5 rounded-full bg-stone-200 dark:bg-stone-700" />
        ))}
      </div>

      <Thread step={step}>
        {/* Fades as it scrolls off, so no edge of it is left under the title bar. */}
        <div
          className={cn(
            "flex flex-col gap-4 transition-opacity duration-300",
            step >= RECIPES && "opacity-0"
          )}
        >
          <Question>{saved.ask}</Question>
          <div>
            <p>{saved.reply}</p>
            <div className="mt-3 rounded-xl border border-stone-200 dark:border-stone-700">
              <RecipeRow {...saved.recipe} />
            </div>
          </div>
        </div>

        {sent && (
          <Arrive>
            <Question>{ask}</Question>
          </Arrive>
        )}
        {step >= SEARCHING && (
          <Arrive>
            <p className="flex items-center gap-2 text-[13px] text-stone-500 dark:text-stone-400">
              <MizenMark />
              <span className={cn(step < ANSWER && "motion-safe:animate-pulse")}>
                {step < ANSWER ? "Searching your recipes" : "Searched your recipes"}
              </span>
            </p>
            {step >= ANSWER && (
              // Every word is laid out from the start, so no line moves as they appear.
              <p className="mt-2.5 text-balance">
                {WORDS.map((word, index) => (
                  <span
                    key={index}
                    className={cn(
                      "transition-opacity duration-200",
                      step > ANSWER + index ? "opacity-100" : "opacity-0"
                    )}
                  >
                    {word}{" "}
                  </span>
                ))}
              </p>
            )}
          </Arrive>
        )}
        {step >= RECIPES && (
          <Arrive>
            <div className="relative -mx-7 divide-y divide-stone-100 rounded-2xl bg-white shadow-[0_0_0_1px_rgba(14,62,110,0.08),0_18px_36px_-12px_rgba(14,62,110,0.4)] sm:-mx-11 dark:divide-stone-700 dark:bg-stone-800 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_18px_36px_-12px_rgba(0,0,0,0.6)]">
              {results.map((recipe) => (
                <RecipeRow key={recipe.title} {...recipe} large />
              ))}
            </div>
          </Arrive>
        )}
      </Thread>

      <div className="relative mx-3 mb-[60px] mt-3 shrink-0 rounded-2xl border border-stone-200 bg-white p-2.5 sm:mx-4 sm:mb-16 dark:border-stone-700 dark:bg-stone-900">
        <p className="h-6 whitespace-nowrap px-1.5 text-[13px] leading-6 sm:text-[15px]">
          {draft}
          {!sent && <Caret />}
          {!draft && (
            <span className="text-stone-400 dark:text-stone-500">Ask about your recipes</span>
          )}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="flex h-8 items-center gap-1.5 rounded-full bg-stone-100 pl-2 pr-3 text-[13px] font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-300">
            <MizenMark />
            Mizen
          </span>
          <motion.span
            animate={{ scale: step === SENT ? [1, 0.88, 1] : 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "flex size-8 items-center justify-center rounded-full transition-colors duration-150",
              draft ? "bg-[var(--color-blue)]" : "bg-stone-200 dark:bg-stone-700"
            )}
          >
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none">
              <path
                d="M9 3v12M9 3l-4 4M9 3l4 4"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.span>
        </div>
      </div>
    </Surface>
  );
}

/** Starts at the top like a new chat, and slides up once the messages outgrow it. */
function Thread({ step, children }: { step: number; children: ReactNode }) {
  const paneRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (!paneRef.current || !listRef.current) return;
      setOffset(Math.min(0, paneRef.current.clientHeight - listRef.current.offsetHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (paneRef.current) observer.observe(paneRef.current);
    return () => observer.disconnect();
  }, [step]);

  return (
    // Clipped only at the title bar. The recipes stand out past the window's sides, and the
    // message box covers what is below.
    <div ref={paneRef} className="min-h-0 flex-1 [clip-path:inset(0_-60px_-60px)]">
      <motion.div
        ref={listRef}
        initial={false}
        animate={{ y: offset }}
        transition={{ duration: reduceMotion || step === 0 ? 0 : 0.55, ease: EASE }}
        className="flex flex-col gap-4 px-5 pb-3 pt-5 text-[14px] leading-6 sm:px-6 sm:text-[15px]"
      >
        {children}
      </motion.div>
    </div>
  );
}

function Arrive({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Question({ children }: { children: ReactNode }) {
  return (
    <p className="ml-auto w-fit max-w-[82%] text-pretty rounded-[18px] bg-stone-100 px-4 py-2 dark:bg-stone-800">
      {children}
    </p>
  );
}

function RecipeRow({
  title,
  time,
  food,
  large,
}: {
  title: string;
  time: string;
  food: Food;
  large?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 px-3.5 py-2.5",
        large && "px-4 py-3.5 sm:px-5 sm:py-5"
      )}
    >
      <FoodIcon food={food} className={cn(large && "size-7")} />
      <span
        className={cn(
          "whitespace-nowrap font-serif text-[15px] font-semibold",
          large && "sm:text-[17px]"
        )}
      >
        {title}
      </span>
      <span className="ml-auto whitespace-nowrap text-[13px] text-stone-500 dark:text-stone-400">
        {time}
      </span>
    </div>
  );
}

function MizenMark() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt="" src={BRAND_ICONS_BY_ID.fish.src} draggable={false} className="h-4 w-auto" />
  );
}
