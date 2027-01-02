"use client";

import {
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { motion, useInView } from "motion/react";
import { MotionSpeed } from "@/components/homepage/motion-speed";
import { useReducedMotionSetting } from "@/hooks/useReducedMotionSetting";
import { IngredientList } from "@/components/IngredientList";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import type { IngredientGroup } from "@/lib/types";
import {
  peekStickerArt,
  requestStickerArt,
  stickerArtKey,
  subscribeStickerArt,
} from "@/lib/sticker-art";
import { cn } from "@/lib/utils";

/** Exported from the illustration maker, so edit them there. */
const illustration = (id: string) => `/assets/illustrations/${id}.svg`;

/**
 * Close-up pictures of the app, and the pieces they share. Each is built from the app's
 * own components (or, where those need live data, their exact classes), cropped tight
 * over a colored ground. One small motion plays when the picture scrolls into view and
 * again on hover, or repeats while on screen if it loops; reduced motion shows the end state.
 */

const STICKER_STROKE = 0.07;
const EASE = [0.23, 1, 0.32, 1] as const;
/** How long a looping picture rests on its last step. */
const LOOP_HOLD = 2600;

export function Shot({
  beats,
  loopTo,
  fade = true,
  className,
  front,
  children,
}: {
  /** Milliseconds from the start at which each step happens. */
  beats: readonly number[];
  /** Repeats while on screen, going back to this step each time. */
  loopTo?: number;
  /** Softens the bottom edge where the app is cut off. */
  fade?: boolean;
  className?: string;
  /** The focal piece when it sits on top: drawn above the fade, so it stays sharp. */
  front?: (step: number) => ReactNode;
  children: (step: number) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: loopTo === undefined, amount: 0.6 });
  const reduceMotion = useReducedMotionSetting();
  const speed = useContext(MotionSpeed);
  const [played, setPlayed] = useState(0);
  const step = reduceMotion ? beats.length : played;

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const done = played >= beats.length;
    if (done && loopTo === undefined) return;
    const timer = window.setTimeout(
      () => setPlayed(done ? (loopTo ?? 0) : played + 1),
      (done ? LOOP_HOLD : beats[played] - (beats[played - 1] ?? 0)) / speed
    );
    return () => window.clearTimeout(timer);
  }, [beats, inView, loopTo, played, reduceMotion, speed]);

  return (
    <div
      ref={ref}
      aria-hidden
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse" || loopTo !== undefined || played < beats.length) return;
        setPlayed(0);
      }}
      className={cn(
        "relative w-full overflow-hidden bg-[linear-gradient(#d3edff,#a3d5fb)] text-left",
        className,
        // The tuning panel can hide the ground.
        "in-data-[pictures=plain]:bg-none!"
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

/** The illustrations these pictures use, by file name. */
export type Food =
  | "bread"
  | "butter"
  | "cherry-tomato"
  | "flour"
  | "garlic"
  | "lemon"
  | "olive-oil"
  | "parsley"
  | "pasta-marinara"
  | "salmon-fillet"
  | "spaghetti"
  | "sugar"
  | "tomato";

export function FoodIcon({ food, className }: { food: Food; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={illustration(food)}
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
  parsley: "parsley",
  lemon: "lemon",
  salmon: "salmon-fillet",
  flour: "flour",
  sugar: "sugar",
  shortening: "butter",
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

/** A piece of the app lifted onto the sky. */
export function Surface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "absolute rounded-2xl bg-white font-sans text-stone-900 shadow-[0_0_0_1px_rgba(14,62,110,0.08),0_28px_50px_-18px_rgba(14,62,110,0.45)]",
        // Tighter without the ground, so the shadow isn't cut off at the picture's sides.
        "in-data-[pictures=plain]:shadow-[0_0_0_1px_rgba(28,25,23,0.08),0_16px_28px_-14px_rgba(28,25,23,0.22)]",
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

const PASTA = group("Pasta", [
  ["12", "oz", "spaghetti"],
  ["2", "cups", "tomatoes"],
  ["4", "cloves", "garlic"],
  ["1/4", "cup", "olive oil"],
]);

const SALMON = group("Main", [
  ["4", "fillets", "salmon"],
  ["1", "", "lemon"],
  ["3", "cloves", "garlic"],
  ["1", "handful", "parsley"],
]);
const BREAD = group("Dough", [
  ["6 1/2", "cups", "flour"],
  ["3", "tbsp", "sugar"],
  ["2", "tbsp", "shortening"],
]);

/* ── The add-recipe bar on Home, for the save section ── */

/**
 * The first recipe is there from the start. Then two beats per input: it lands in the bar
 * and the card loads, then its recipe fills in. The last beat is the first recipe again.
 */
const IMPORT_BEATS = [2200, 3300, 5500, 6600, 8800, 9900] as const;

/** One bar, three kinds of input, and the recipe each one turns into. */
const IMPORTS: {
  id: string;
  input: ReactNode;
  title: string;
  food: Food;
  groups: IngredientGroup[];
}[] = [
  {
    id: "text",
    input: <InputLabel title="Lemon salmon for 4! Rub…" note="Pasted text" />,
    title: "Lemon Salmon",
    food: "salmon-fillet",
    groups: SALMON,
  },
  {
    id: "photo",
    input: (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          src="/assets/homemade-white-bread-recipe.jpg"
          draggable={false}
          className="-my-1 -ml-1 h-9 w-12 shrink-0 rounded-lg object-cover"
        />
        <InputLabel title="Recipe card" note="Photo" />
      </>
    ),
    title: "White Bread",
    food: "bread",
    groups: BREAD,
  },
  {
    id: "link",
    input: (
      <>
        <FoodIcon food="pasta-marinara" />
        <InputLabel title="Garlic Spaghetti" note="thenoodlepot.com" />
      </>
    ),
    title: "Garlic Spaghetti",
    food: "pasta-marinara",
    groups: PASTA,
  },
];

function InputLabel({ title, note }: { title: string; note: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-[13px] font-medium leading-[17px] text-stone-700">
        {title}
      </span>
      <span className="truncate text-[11px] leading-[14px] text-stone-400">{note}</span>
    </span>
  );
}

/** Name and amount widths for the loading rows. Each row is as tall as a real ingredient's. */
const LOADING_ROWS = [
  ["w-24", "w-12"],
  ["w-32", "w-10"],
  ["w-20", "w-14"],
  ["w-28", "w-11"],
];
const LOADING_BAR = "rounded-md bg-stone-200/80";

/** Pieces of the recipe card that trade places: one shows while the rest are faded out. */
function Fade({
  show,
  className,
  children,
}: {
  show: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "absolute inset-x-0 top-0 transition-opacity ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
        // In slower than out, so the two are never both half there.
        show ? "opacity-100 duration-300" : "opacity-0 duration-150",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Always shows an input and its recipe, so nothing has to arrive when it scrolls into view.
 * On desktop the app sits in the middle of the picture.
 */
export function ImportShot({ className }: { className?: string }) {
  return (
    <Shot beats={IMPORT_BEATS} loopTo={1} className={className}>
      {(step) => {
        const current = IMPORTS[Math.ceil(step / 2) % IMPORTS.length];
        const reading = step % 2 === 1;
        return (
          <div className="absolute inset-0 md:[zoom:1.2] min-[1120px]:[@media(min-height:900px)]:[zoom:1.45]">
            <Surface className="inset-x-5 top-7 flex h-[60px] items-center gap-2 pl-2 pr-1.5 md:inset-x-[21%] min-[1120px]:inset-x-[18%]">
              <motion.span
                key={current.id}
                initial={step === 0 ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="flex min-w-0 items-center gap-2 rounded-xl bg-stone-100 px-2.5 py-1.5"
              >
                {current.input}
              </motion.span>
              <span className="ml-auto flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-blue)]">
                {reading ? (
                  <span className="size-4 rounded-full border-[1.5px] border-[#fff]/40 border-t-[#fff] motion-safe:animate-spin" />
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
              </span>
            </Surface>
            {/* The card stays put. It loads while an input is read, then fills in. */}
            <Surface className="inset-x-5 top-[112px] h-[400px] pt-5 md:inset-x-[17%] md:pt-6 min-[1120px]:inset-x-[14%]">
              {IMPORTS.map(({ id, food }) => {
                const open = !reading && id === current.id;
                return (
                  <motion.div
                    key={id}
                    initial={false}
                    animate={open ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                    transition={{ duration: open ? 0.3 : 0.15, ease: EASE }}
                    className="absolute -right-2 -top-3 z-10 md:-right-7 md:-top-4"
                  >
                    <Sticker
                      src={illustration(food)}
                      className="size-[68px] rotate-6 md:size-[112px]"
                    />
                  </motion.div>
                );
              })}
              <div className="relative h-[27px] md:h-8">
                <Fade show={reading} className="px-6 pt-0.5">
                  <div
                    className={cn(LOADING_BAR, "h-6 w-40 motion-safe:animate-pulse md:h-7 md:w-48")}
                  />
                </Fade>
                {IMPORTS.map(({ id, title }) => (
                  <Fade key={id} show={!reading && id === current.id}>
                    <p className="px-6 font-serif text-[23px] font-bold leading-[1.15] tracking-tight md:text-[28px]">
                      {title}
                    </p>
                  </Fade>
                ))}
              </div>
              <RecipeTabsBar active="prep" className="mt-4 md:mt-5" />
              <div className="relative">
                <Fade show={reading} className="px-6 pt-1">
                  <div className="motion-safe:animate-pulse">
                    {LOADING_ROWS.map(([name, amount]) => (
                      <div
                        key={name}
                        className="flex h-[52px] items-center gap-3 border-b border-stone-100"
                      >
                        <span className={cn(LOADING_BAR, "size-5 rounded-[5px]")} />
                        <span className={cn(LOADING_BAR, "size-6 rounded-full")} />
                        <span className={cn(LOADING_BAR, "h-4", name)} />
                        <span className={cn(LOADING_BAR, "ml-auto h-3.5", amount)} />
                      </div>
                    ))}
                  </div>
                </Fade>
                {IMPORTS.map(({ id, groups }) => (
                  <Fade
                    key={id}
                    show={!reading && id === current.id}
                    className="px-6 pt-1 md:px-3 [&>div>div:first-child]:hidden [&_.ingredient-group-accordion>div:first-child]:hidden"
                  >
                    <IngredientList groups={groups} renderIcon={ingredientIcon} />
                  </Fade>
                ))}
              </div>
            </Surface>
          </div>
        );
      }}
    </Shot>
  );
}

export const RECIPE_TABS = [
  { id: "prep", label: "Prep", icon: BRAND_ICONS_BY_ID.knife.src },
  { id: "cook", label: "Cook", icon: BRAND_ICONS_BY_ID.pan.src },
];

/** A picture of the recipe page's Prep and Cook tabs. */
export function RecipeTabsBar({
  active,
  className,
}: {
  active: "prep" | "cook";
  className?: string;
}) {
  return (
    <div
      className={cn("flex items-end border-b border-[var(--color-border-light)] px-4", className)}
    >
      {RECIPE_TABS.map(({ id, label, icon }) => (
        <span
          key={id}
          data-state={id === active ? "active" : "inactive"}
          className="folder-tab-trigger -mb-px h-11 !px-6 font-sans text-[15px] font-medium"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt="" src={icon} draggable={false} className="size-6" />
          {label}
        </span>
      ))}
    </div>
  );
}
