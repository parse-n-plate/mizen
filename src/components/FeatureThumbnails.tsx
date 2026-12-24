"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { SearchIcon } from "lucide-react";
import Alarm from "@solar-icons/react/csr/time/Alarm";
import Ruler from "@solar-icons/react/csr/tools/Ruler";
import { HeartButton } from "@/components/HeartButton";
import { IngredientList } from "@/components/IngredientList";
import { ServingsAdjuster } from "@/components/ServingsAdjuster";
import { StepList } from "@/components/StepList";
import { RecipeSection } from "@/components/shared/recipe-section";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import { UnitSystemSelect } from "@/components/ui/unit-system-select";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import type { DiffMap } from "@/hooks/useIngredientDiff";
import type { ProductFeature } from "@/lib/product-copy";
import { convertInstructionTemperatures, convertInstructionUnits } from "@/lib/recipe-preferences";
import type { IngredientGroup } from "@/lib/types";
import {
  peekStickerArt,
  requestStickerArt,
  stickerArtKey,
  subscribeStickerArt,
} from "@/lib/sticker-art";
import { cn } from "@/lib/utils";
import { scaleIngredients } from "@/utils/ingredientScaler";

/**
 * Close-up pictures of the app, one per feature. Each is built from the app's
 * own components (or, where those need live data, their exact classes), cropped
 * tight over the homepage's blue sky. One small motion plays when the picture
 * scrolls into view and again on hover; reduced motion shows the end state.
 */

const STICKER_STROKE = 0.07;
const EASE = [0.23, 1, 0.32, 1] as const;

type ShotProps = {
  className?: string;
  /** Room for more of the app. Only the import picture uses it. */
  wide?: boolean;
};

export function Shot({
  beats,
  fade = true,
  className,
  front,
  children,
}: {
  /** Milliseconds from the start at which each step happens. */
  beats: readonly number[];
  /** Softens the bottom edge where the app is cut off. */
  fade?: boolean;
  className?: string;
  /** The focal piece when it sits on top: drawn above the fade, so it stays sharp. */
  front?: (step: number) => ReactNode;
  children: (step: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduceMotion = useReducedMotion();
  const [run, setRun] = useState(0);
  const [played, setPlayed] = useState(0);
  const step = reduceMotion ? beats.length : played;

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const timers = beats.map((ms, index) => window.setTimeout(() => setPlayed(index + 1), ms));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [beats, inView, reduceMotion, run]);

  return (
    <div
      ref={ref}
      aria-hidden
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse" || played < beats.length) return;
        setPlayed(0);
        setRun((value) => value + 1);
      }}
      className={cn(
        "relative w-full overflow-hidden bg-[linear-gradient(#d3edff,#a3d5fb)] text-left dark:bg-[linear-gradient(#1d4a73,#143454)]",
        className
      )}
    >
      <div
        inert
        className={cn(
          "absolute inset-0 select-none",
          fade && "[mask-image:linear-gradient(#000_80%,transparent)]"
        )}
      >
        {children(step)}
      </div>
      {front && (
        <div inert className="absolute inset-0 select-none">
          {front(step)}
        </div>
      )}
    </div>
  );
}

export type Food =
  | "chickpeas"
  | "cucumber"
  | "curry"
  | "garlic"
  | "lemon"
  | "loaf"
  | "milk"
  | "olive-oil"
  | "parsley"
  | "pasta"
  | "pie"
  | "red-onion"
  | "salmon"
  | "soup"
  | "spaghetti"
  | "stew"
  | "taco"
  | "tomato";

/** Plain shapes for now. Final artwork can replace these files under the same names. */
export const foodSrc = (food: Food) => `/assets/food/${food}.svg`;

export function FoodIcon({ food, className }: { food: Food; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={foodSrc(food)}
      draggable={false}
      className={cn("size-6 shrink-0 object-contain", className)}
    />
  );
}

const INGREDIENT_ART: Record<string, Food> = {
  spaghetti: "spaghetti",
  tomatoes: "tomato",
  garlic: "garlic",
  "olive oil": "olive-oil",
  chickpeas: "chickpeas",
  cucumber: "cucumber",
  "red onion": "red-onion",
  parsley: "parsley",
  lemon: "lemon",
};
const ingredientIcon = (name: string) => <FoodIcon food={INGREDIENT_ART[name]} />;

/** Artwork with the white die-cut edge the homepage's stickers have. Sized by its class. */
export function Sticker({ src, className }: { src: string; className?: string }) {
  const key = stickerArtKey(src, STICKER_STROKE);
  const art = useSyncExternalStore(
    subscribeStickerArt,
    () => peekStickerArt(key),
    () => undefined
  );
  useEffect(() => requestStickerArt(src, STICKER_STROKE), [src]);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={art ?? src}
      draggable={false}
      className={cn(
        "max-w-none object-contain drop-shadow-[0_5px_8px_rgba(12,74,120,0.25)]",
        className
      )}
    />
  );
}

/** Invented recipes and sites, so no picture names a real one. */
const LIBRARY: { title: string; site: string; food: Food }[] = [
  { title: "Miso Salmon", site: "misoandmarrow.com", food: "salmon" },
  { title: "Banana Bread", site: "butterandthyme.kitchen", food: "loaf" },
  { title: "Lemon Orzo Soup", site: "bigpotlittlepot.com", food: "soup" },
  { title: "Crispy Potato Tacos", site: "saucytuesday.com", food: "taco" },
];

/** A piece of the app lifted onto the sky. */
export function Surface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "absolute rounded-2xl bg-white font-sans text-stone-900 shadow-[0_0_0_1px_rgba(14,62,110,0.08),0_28px_50px_-18px_rgba(14,62,110,0.45)] dark:bg-stone-900 dark:text-stone-50 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_28px_50px_-18px_rgba(0,0,0,0.6)]",
        className
      )}
    >
      {children}
    </div>
  );
}

function group(groupName: string, items: [string, string, string][]): IngredientGroup[] {
  return [
    {
      groupName,
      ingredients: items.map(([amount, units, ingredient]) => ({ amount, units, ingredient })),
    },
  ];
}

const noop = () => {};

const PASTA = group("Pasta", [
  ["12", "oz", "spaghetti"],
  ["2", "cups", "tomatoes"],
  ["4", "cloves", "garlic"],
  ["1/4", "cup", "olive oil"],
]);

/* ── Any link, text, or photo: the add-recipe bar on Home ── */

const IMPORT_BEATS = [700, 1300, 2500] as const;
const PASTA_STEPS = [
  { title: "Boil the pasta", detail: "Cook the spaghetti in salted water until just tender." },
  { title: "Warm the garlic", detail: "Heat the olive oil and garlic over low heat until golden." },
  { title: "Toss", detail: "Add the tomatoes and pasta, and stir until glossy." },
];

/** `wide` is the leading picture: from tablets up, the whole recipe page instead of its title. */
function ImportShot({ className, wide }: ShotProps) {
  return (
    <Shot beats={IMPORT_BEATS} className={className}>
      {(step) => (
        <div className="absolute inset-0 md:[zoom:1.2]">
          <Surface
            className={cn(
              "inset-x-5 top-8 flex h-[60px] items-center gap-2 pl-2 pr-1.5",
              wide && "md:inset-x-[21%]"
            )}
          >
            {step === 0 ? (
              <span className="pl-3 text-[15px] text-stone-400 dark:text-stone-500">
                Paste a URL, text, or image&hellip;
              </span>
            ) : (
              <motion.span
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="flex min-w-0 items-center gap-2 rounded-xl bg-stone-100 py-1.5 pl-2.5 pr-3 dark:bg-stone-800"
              >
                <FoodIcon food="pasta" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[13px] font-medium leading-[17px] text-stone-700 dark:text-stone-200">
                    Garlic Spaghetti
                  </span>
                  <span className="truncate text-[11px] leading-[14px] text-stone-400 dark:text-stone-500">
                    thenoodlepot.com
                  </span>
                </span>
              </motion.span>
            )}
            <motion.span
              animate={{ scale: step === 2 ? [1, 0.9, 1] : 1 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "ml-auto flex size-10 shrink-0 items-center justify-center rounded-xl",
                step === 0 ? "bg-stone-200 dark:bg-stone-700" : "bg-[var(--color-blue)]"
              )}
            >
              {step === 2 ? (
                <span className="size-4 animate-spin rounded-full border-[1.5px] border-[#fff]/40 border-t-[#fff]" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path
                    d="M9 3v12M9 3l-4 4M9 3l4 4"
                    stroke="#fff"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </motion.span>
          </Surface>
          <motion.div
            initial={false}
            animate={{ y: step >= 3 ? 0 : 260 }}
            transition={{ duration: step >= 3 ? 0.7 : 0, ease: EASE }}
            className={cn("absolute inset-x-5 top-[112px]", wide && "md:inset-x-[9%]")}
          >
            <Surface className={cn("inset-x-0 h-[340px] px-6 pt-6", wide && "md:px-8")}>
              <Sticker
                src={foodSrc("pasta")}
                className={cn(
                  "absolute -right-3 top-7 size-[84px] rotate-6",
                  wide && "md:-right-7 md:-top-4 md:size-[128px]"
                )}
              />
              <p className="font-serif text-[25px] font-bold leading-[1.15] md:text-[28px] tracking-tight">
                Garlic Spaghetti
              </p>
              <p className="mt-3 text-sm text-stone-400 dark:text-stone-500">
                Serves <span className="font-medium text-stone-600 dark:text-stone-300">4</span>
              </p>
              <div className={cn("mt-5", wide && "md:grid md:grid-cols-[5fr_6fr] md:gap-8")}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Ingredients
                  </p>
                  <div className="mt-1 md:-mx-3 [&>div>div:first-child]:hidden [&_.ingredient-group-accordion>div:first-child]:hidden">
                    <IngredientList groups={PASTA} renderIcon={ingredientIcon} />
                  </div>
                </div>
                {wide && (
                  <div className="hidden md:block">
                    <StepList steps={PASTA_STEPS} />
                  </div>
                )}
              </div>
            </Surface>
          </motion.div>
        </div>
      )}
    </Shot>
  );
}

/* ── Scale the servings: the servings slider and ingredient list ── */

const SERVINGS_BEATS = [700, 1000, 1300, 1600] as const;

function ServingsShot({ className }: { className?: string }) {
  return (
    <Shot beats={SERVINGS_BEATS} className={className}>
      {(step) => {
        const servings = 4 + step;
        const diff: DiffMap = new Map(
          step === 0
            ? []
            : PASTA[0].ingredients.map((item, index) => [
                `Pasta-${index}`,
                { oldAmount: item.amount, oldUnits: item.units },
              ])
        );
        return (
          <div className="absolute inset-0 md:[zoom:1.12]">
            <Surface className="inset-x-5 top-[84px] h-[420px] px-4 pt-7 md:inset-x-6 md:px-2 [&>div>div:first-child]:hidden [&_.ingredient-group-accordion>div:first-child]:hidden max-md:[&_.amount-diff-old]:hidden">
              <IngredientList
                groups={scaleIngredients(PASTA, 4, servings)}
                diffMap={diff}
                diffGeneration={0}
                renderIcon={ingredientIcon}
              />
            </Surface>
            <div className="absolute inset-x-3 top-8 rounded-2xl shadow-[0_20px_36px_-14px_rgba(14,62,110,0.5)] [&_[role=slider]_*]:!transition-[width,left] [&_[role=slider]_*]:!duration-300">
              <ServingsAdjuster
                servings={servings}
                originalServings={4}
                onServingsChange={noop}
                isOpen
                embedded
              />
            </div>
          </div>
        );
      }}
    </Shot>
  );
}

/* ── Your units: the units menu over a recipe's steps ── */

const UNITS_BEATS = [900] as const;
const UNIT_OPTIONS = [
  { value: "original", label: "Original (Imperial)", meta: "source" },
  { value: "metric", label: "Metric", meta: "g / ml" },
  { value: "imperial", label: "Imperial", meta: "oz / cup" },
];
const BAKE = [
  { title: "Mix", detail: "Add 1 cup milk." },
  { title: "Bake", detail: "Bake at 350\u00b0F." },
];
const BAKE_ART: Food[] = ["milk", "loaf"];

function UnitsShot({ className }: { className?: string }) {
  return (
    <Shot
      beats={UNITS_BEATS}
      className={className}
      front={(step) => (
        <div className="absolute bottom-6 left-4 md:bottom-8 md:left-[84px] md:[zoom:1.15]">
          <UnitSystemSelect
            value={step > 0 ? "metric" : "original"}
            options={UNIT_OPTIONS}
            onValueChange={noop}
            className="shadow-[0_24px_44px_-12px_rgba(14,62,110,0.5)]"
          />
        </div>
      )}
    >
      {(step) => {
        const metric = step > 0;
        const steps = metric
          ? convertInstructionTemperatures(convertInstructionUnits(BAKE, "metric"), "c")
          : BAKE;
        return (
          <Surface className="-right-10 left-4 top-7 h-[480px] px-5 pt-5 md:left-7 md:px-7 md:pt-7">
            {steps.map((item, row) => (
              <motion.p
                key={`${item.title}-${metric}`}
                initial={{ opacity: 0.2 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
                className="mb-3 whitespace-nowrap text-[22px] font-medium leading-[1.35] text-stone-800 md:mb-4 md:text-[28px] dark:text-stone-100"
              >
                {item.detail.split(/(\d+\s?(?:mL|g)\b|\d+\u00b0C)/).map((part, index) =>
                  index % 2 ? (
                    <span key={index} className="text-[var(--color-blue)]">
                      {part}
                    </span>
                  ) : (
                    part
                  )
                )}
                <Sticker
                  src={foodSrc(BAKE_ART[row])}
                  className="-my-3 ml-2 inline-block size-[46px] rotate-6 align-middle md:ml-3 md:size-[60px]"
                />
              </motion.p>
            ))}
          </Surface>
        );
      }}
    </Shot>
  );
}

/* ── Check off as you go: the ingredient list ── */

const CHECK_BEATS = [700, 1400] as const;
const SALAD = group("Chopped salad", [
  ["1", "can", "chickpeas"],
  ["1", "", "cucumber"],
  ["1/2", "", "red onion"],
  ["1", "handful", "parsley"],
  ["1", "", "lemon"],
]);

function CheckOffShot({ className }: { className?: string }) {
  return (
    <Shot beats={CHECK_BEATS} className={className}>
      {(step) => (
        <Surface className="-right-24 left-8 top-9 h-[520px] pl-5 pt-3 [zoom:1.25] md:[zoom:1.4] [&>div>div:first-child]:hidden">
          <IngredientList
            groups={SALAD}
            checkedItems={new Set(["Chopped salad-0", "Chopped salad-1"].slice(0, step))}
            onCheckedItemsChange={noop}
            renderIcon={ingredientIcon}
          />
        </Surface>
      )}
    </Shot>
  );
}

/* ── Prep notes: the "Before cooking" section on a recipe ── */

const PREP_BEATS = [900, 2100] as const;

function PrepNotesShot({ className }: { className?: string }) {
  return (
    <Shot
      beats={PREP_BEATS}
      className={className}
      front={() => (
        <Sticker
          src={BRAND_ICONS_BY_ID["egg-timer"].src}
          className="absolute right-3 top-6 h-[92px] rotate-12 md:right-6 md:top-7 md:h-[120px]"
        />
      )}
    >
      {(step) => (
        <Surface className="inset-x-5 top-14 h-[440px] px-4 pt-3 md:px-2 md:[zoom:1.2]">
          <RecipeSection
            title="Prep notes"
            count={3}
            open={step > 0}
            summary={
              step === 0 && (
                <>
                  <Alarm size={16} className="mt-0.5 shrink-0" />
                  <span>Soak the chickpeas &middot; Overnight</span>
                </>
              )
            }
          >
            <ul className="pt-2 md:px-3">
              {[
                { action: "Soak the chickpeas", timing: "Overnight" },
                { action: "Chop the onion" },
                { action: "Heat the oven to 400\u00b0F" },
              ].map((note, index) => {
                const checked = index === 0 && step > 1;
                return (
                  <li
                    key={note.action}
                    className="flex items-start gap-2.5 py-2 text-[15px] text-stone-800 dark:text-stone-200"
                  >
                    <IngredientCheckbox checked={checked} onChange={noop} className="mt-0.5" />
                    <span>
                      <span className={checked ? "line-through opacity-60" : ""}>
                        {note.action}
                      </span>
                      {note.timing && (
                        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-stone-500 dark:text-stone-400">
                          <Alarm size={14} />
                          {note.timing}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </RecipeSection>
        </Surface>
      )}
    </Shot>
  );
}

/* ── Free, no account: the recipe library, in a browser ── */

const FREE_BEATS = [900] as const;

function FreeShot({ className }: { className?: string }) {
  return (
    <Shot beats={FREE_BEATS} className={className}>
      {(step) => (
        <Surface className="-right-16 left-7 top-10 h-[460px] overflow-hidden md:[zoom:1.15]">
          <div className="flex h-11 items-center gap-1.5 bg-stone-100 px-4 dark:bg-stone-800">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="size-2.5 rounded-full bg-stone-300 dark:bg-stone-600" />
            ))}
            <span className="ml-3 flex-1 rounded-md bg-white px-3 py-1 text-[13px] text-stone-500 dark:bg-stone-900 dark:text-stone-400">
              mizen.recipes
            </span>
          </div>
          <div className="px-5">
            <div className="flex gap-6 border-b border-stone-200 pt-4 text-sm font-medium dark:border-stone-800">
              <span className="-mb-px border-b-2 border-stone-900 pb-3 dark:border-stone-100">
                All recipes
              </span>
              <span className="pb-3 text-stone-500 dark:text-stone-400">Favorites</span>
            </div>
            <p className="pb-1 pt-4 text-xs font-medium text-stone-400 dark:text-stone-500">
              This week
            </p>
            <AnimatePresence initial={false}>
              {step > 0 && (
                <motion.div
                  key="new"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0, transition: { duration: 0 } }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="overflow-hidden"
                >
                  <LibraryRow {...LIBRARY[0]} />
                </motion.div>
              )}
            </AnimatePresence>
            {LIBRARY.slice(1).map((recipe) => (
              <LibraryRow key={recipe.title} {...recipe} />
            ))}
          </div>
        </Surface>
      )}
    </Shot>
  );
}

function LibraryRow({ title, site, food }: (typeof LIBRARY)[number]) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <FoodIcon food={food} className="size-7" />
      <span className="flex flex-col whitespace-nowrap">
        <span className="font-serif text-base font-semibold leading-snug">{title}</span>
        <span className="text-xs text-stone-400 dark:text-stone-500">{site}</span>
      </span>
    </div>
  );
}

/* ── Copy or print: the recipe toolbar, and the page it prints ── */

const COPY_BEATS = [700, 1500] as const;

function CopyPrintShot({ className }: { className?: string }) {
  return (
    <Shot beats={COPY_BEATS} className={className}>
      {(step) => (
        <>
          <motion.div
            initial={false}
            animate={step >= 2 ? { y: 0, rotate: -4 } : { y: 130, rotate: 0 }}
            transition={{ duration: step >= 2 ? 0.8 : 0, ease: EASE }}
            className="absolute left-[14%] top-[128px] h-[400px] w-[72%] bg-[#fff] px-7 pt-7 text-[#1c1917] shadow-[0_28px_50px_-18px_rgba(14,62,110,0.55)]"
          >
            <p className="font-serif text-[26px] font-bold leading-tight tracking-tight">
              Lemon Orzo Soup
            </p>
            <Sticker
              src={foodSrc("soup")}
              className="absolute right-4 top-[92px] size-[72px] rotate-6 md:right-7 md:top-[76px] md:size-[104px]"
            />
            <p className="mt-1.5 font-sans text-sm text-[#78716c]">Serves 4</p>
            <ul className="mt-4 space-y-2 font-sans text-[15px]">
              {["1 cup orzo", "6 cups broth", "2 lemons", "1 bunch dill"].map((line) => (
                <li key={line} className="border-b border-[#e7e5e4] pb-2">
                  {line}
                </li>
              ))}
            </ul>
          </motion.div>
          <div className="absolute left-1/2 top-9 -translate-x-1/2">
            <div className="relative flex items-center gap-1 rounded-2xl bg-white p-1.5 text-stone-400 shadow-[0_20px_36px_-14px_rgba(14,62,110,0.5)] dark:bg-stone-900 dark:text-stone-500">
              <span className="flex size-12 items-center justify-center">
                <Ruler size={22} />
              </span>
              <motion.span
                animate={{ scale: step === 1 ? [1, 0.88, 1] : 1 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  "relative flex size-12 items-center justify-center rounded-xl",
                  step >= 1 && "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-50"
                )}
              >
                <LineIcon>
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </LineIcon>
              </motion.span>
              <span
                className={cn(
                  "flex size-12 items-center justify-center rounded-xl",
                  step >= 2 && "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-50"
                )}
              >
                <LineIcon>
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect width="12" height="8" x="6" y="14" />
                </LineIcon>
              </span>
            </div>
            <AnimatePresence>
              {step >= 1 && (
                <motion.span
                  key="copied"
                  initial={{ opacity: 0, y: -4, x: "-50%" }}
                  animate={{ opacity: 1, y: 0, x: "-50%" }}
                  exit={{ opacity: 0, x: "-50%", transition: { duration: 0 } }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="absolute left-1/2 top-[68px] rounded-md bg-stone-900 px-3 py-1.5 font-sans text-sm font-medium text-[#fff] dark:bg-stone-700"
                >
                  Copied!
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </>
      )}
    </Shot>
  );
}

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="size-[22px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/* ── Favorites and search: the ⌘K palette and the favorite button ── */

const SEARCH_BEATS = [600, 720, 840, 960, 1080, 1200, 2000] as const;
const SEARCHABLE: { title: string; food: Food }[] = [
  { title: "Smoky Chickpea Stew", food: "stew" },
  { title: "Crispy Potato Tacos", food: "taco" },
  { title: "Chicken Pot Pie", food: "pie" },
  { title: "Chickpea Curry", food: "curry" },
];

function FavoritesShot({ className }: { className?: string }) {
  return (
    <Shot
      beats={SEARCH_BEATS}
      className={className}
      front={(step) => {
        const saved = step >= SEARCH_BEATS.length;
        return (
          <motion.div
            initial={false}
            animate={{ scale: saved ? [1, 1.12, 1] : 1 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="absolute bottom-4 right-5 flex size-[76px] md:bottom-9 md:right-10 md:size-[92px] items-center justify-center rounded-full bg-white shadow-[0_24px_44px_-12px_rgba(14,62,110,0.55)] dark:bg-stone-800"
          >
            <span className="flex [zoom:1.8] md:[zoom:2.2]">
              <HeartButton
                isFavorite={saved}
                saving={false}
                unsaving={false}
                onSave={noop}
                onUnsave={noop}
              />
            </span>
          </motion.div>
        );
      }}
    >
      {(step) => {
        const query = "chickp".slice(0, step);
        const matches = SEARCHABLE.filter(({ title }) => title.toLowerCase().includes(query));
        return (
          <>
            <Surface className="-right-14 left-7 top-9 h-[460px] md:[zoom:1.2]">
              <div className="flex h-14 items-center gap-2 border-b border-border px-4 text-base">
                <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
                <span>
                  {query}
                  <Caret />
                  {!query && <span className="text-muted-foreground">Search or paste a URL</span>}
                </span>
              </div>
              <div className="p-2">
                <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  {query ? "Recipes" : "Recent"}
                </p>
                {matches.map(({ title, food }, index) => (
                  <div
                    key={title}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                      index === 0 && "bg-accent text-accent-foreground"
                    )}
                  >
                    <FoodIcon food={food} />
                    <span className="whitespace-nowrap font-medium">{title}</span>
                  </div>
                ))}
              </div>
            </Surface>
          </>
        );
      }}
    </Shot>
  );
}

/** Set inside the text it follows, so it sits right after the last letter on the same line. */
export function Caret() {
  return (
    <span className="ml-px inline-block h-[1.2em] w-[1.5px] align-[-0.22em] bg-stone-900 motion-safe:animate-pulse dark:bg-stone-100" />
  );
}

/* ── Edit as plain text: the Edit recipe form ── */

const EDIT_TEXT = ", diced";
const EDIT_BEATS = Array.from(EDIT_TEXT, (_, index) => 700 + index * 90);

function EditShot({ className }: { className?: string }) {
  return (
    <Shot
      beats={EDIT_BEATS}
      className={className}
      front={() => (
        <Sticker
          src={foodSrc("red-onion")}
          className="absolute right-5 top-5 size-[64px] md:right-9 md:top-6 md:size-[96px]"
        />
      )}
    >
      {(step) => (
        <Surface className="-right-20 left-7 top-10 h-[460px] px-6 pt-6 md:[zoom:1.15]">
          <p className="text-lg font-semibold leading-none">Edit recipe</p>
          <p className="mt-6 text-sm font-medium">Ingredients</p>
          {/* Drawn rather than a real textarea so the caret can follow the text. */}
          <div className="mt-1.5 h-[320px] whitespace-nowrap rounded-md border border-ring px-3 py-2.5 font-mono text-[14px] leading-8 md:text-[15px] text-stone-500 ring-[3px] ring-ring/50 dark:text-stone-400">
            <p>- **8** corn tortillas</p>
            <p className="text-stone-900 dark:text-stone-50">
              - **1** onion{EDIT_TEXT.slice(0, step)}
              <Caret />
            </p>
            <p>- **1 cup** cabbage</p>
            <p>- **1** lime</p>
            <p>- **1/2 cup** crema</p>
          </div>
        </Surface>
      )}
    </Shot>
  );
}

const SHOTS: Record<ProductFeature["id"], (props: ShotProps) => ReactNode> = {
  import: ImportShot,
  servings: ServingsShot,
  units: UnitsShot,
  "check-off": CheckOffShot,
  "prep-notes": PrepNotesShot,
  free: FreeShot,
  "copy-print": CopyPrintShot,
  favorites: FavoritesShot,
  edit: EditShot,
};

/** Decorative: the feature's title and text say what the picture shows. */
export function FeatureThumbnail({
  id,
  ...props
}: ShotProps & {
  id: ProductFeature["id"];
}) {
  const Picture = SHOTS[id];
  return <Picture {...props} />;
}
