"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  FoodIcon,
  RecipeTabsBar,
  Shot,
  Sticker,
  SALMON,
  Surface,
  foodSrc,
  ingredientIcon,
  type Food,
} from "@/components/FeatureThumbnails";
import { IngredientList } from "@/components/IngredientList";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import type { HomeCooksMoment } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/**
 * One recipe followed through Prep and Cook, then kept in the library. The tile supplies
 * the background, so these sit on nothing. Each plays once in view and again on
 * hover, like the feature pictures.
 */

const EASE = [0.23, 1, 0.32, 1] as const;
const ON_TILE = "bg-none dark:bg-none";
const noop = () => {};
const RECIPE_TITLE = "Lemon Salmon";

/* ── Keep every recipe here: tonight's recipe, back in the library ── */

const KEEP_BEATS = [900] as const;
const LIBRARY: { title: string; food: Food; color: string }[] = [
  { title: "Banana Bread", food: "loaf", color: "bg-[#f7e3c8]" },
  { title: RECIPE_TITLE, food: "salmon", color: "bg-[#ffdcd0]" },
  { title: "Chickpea Curry", food: "curry", color: "bg-[#dcefcf]" },
  { title: "Crispy Potato Tacos", food: "taco", color: "bg-[#fff1bf]" },
];

function KeepPicture() {
  return (
    <Shot beats={KEEP_BEATS} fade={false} className={cn(ON_TILE, "h-[250px] md:h-[272px]")}>
      {(step) => (
        <ul className="absolute left-6 top-7 flex gap-3.5 font-sans md:left-2 md:top-9">
          {LIBRARY.map(({ title, food, color }) => {
            const picked = step > 0 && title === RECIPE_TITLE;
            return (
              <motion.li
                key={title}
                initial={false}
                animate={picked ? { y: -10, rotate: -2 } : { y: 0, rotate: 0 }}
                transition={{ duration: picked ? 0.5 : 0, ease: EASE }}
                className={cn(
                  "w-[136px] shrink-0 md:w-[150px] rounded-2xl bg-white p-2 text-stone-900 dark:bg-stone-800 dark:text-stone-50",
                  picked
                    ? "shadow-[0_0_0_2px_var(--color-blue),0_24px_34px_-14px_rgba(14,62,110,0.55)]"
                    : "shadow-[0_0_0_1px_rgba(14,62,110,0.08),0_10px_20px_-12px_rgba(14,62,110,0.4)]"
                )}
              >
                <span
                  className={cn("flex h-[112px] items-center justify-center rounded-lg", color)}
                >
                  <FoodIcon food={food} className="size-16" />
                </span>
                <span className="block h-[58px] px-1.5 pt-2.5 font-serif text-[15px] font-semibold leading-[1.3]">
                  {title}
                </span>
              </motion.li>
            );
          })}
        </ul>
      )}
    </Shot>
  );
}

/** The recipe page, open on one of its two tabs. */
function RecipePage({
  tab,
  sticker,
  children,
}: {
  tab: "prep" | "cook";
  sticker: ReactNode;
  children: ReactNode;
}) {
  return (
    <Surface className="inset-x-5 top-7 h-[560px] pt-6 md:inset-x-8">
      {sticker}
      <p className="px-6 font-serif text-[23px] font-bold leading-[1.15] tracking-tight md:text-[26px]">
        {RECIPE_TITLE}
      </p>
      <RecipeTabsBar active={tab} className="mt-4" />
      {children}
    </Surface>
  );
}

const PAGE_HEIGHT = "h-[372px] md:h-[400px]";

/* ── Prep first: the ingredients, checked off one by one ── */

const PREP_BEATS = [700, 1300, 1900] as const;

function PrepPicture() {
  return (
    <Shot beats={PREP_BEATS} fade={false} className={cn(ON_TILE, PAGE_HEIGHT)}>
      {(step) => (
        <RecipePage
          tab="prep"
          sticker={
            <Sticker
              src={BRAND_ICONS_BY_ID["cutting-board"].src}
              className="absolute -right-3 -top-4 h-[84px] rotate-12 md:-right-5 md:h-[104px]"
            />
          }
        >
          <div className="px-6 pt-1.5 md:px-3 [&>div>div:first-child]:hidden [&_.ingredient-group-accordion>div:first-child]:hidden">
            <IngredientList
              groups={SALMON}
              checkedItems={new Set(["Main-0", "Main-1", "Main-2"].slice(0, step))}
              onCheckedItemsChange={noop}
              renderIcon={ingredientIcon}
            />
          </div>
        </RecipePage>
      )}
    </Shot>
  );
}

/* ── Then cook: a phone at the stove, open on the Cook tab, following each step ── */

const COOK_BEATS = [900, 1900, 2900] as const;
const SALMON_STEPS = [
  { title: "Season", detail: "Rub the salmon with the garlic and a pinch of salt." },
  { title: "Roast", detail: "Bake at 400\u00b0F for 12 minutes, until it flakes." },
  { title: "Finish", detail: "Squeeze over the lemon and scatter the parsley." },
];
const PHONE_TABS = [
  { id: "prep", label: "Prep", icon: BRAND_ICONS_BY_ID.knife.src },
  { id: "cook", label: "Cook", icon: "/assets/icon-cook.svg" },
];

/** Drawn as the phone layout, unlike Prep's desktop page, so the two tiles don't mirror each other. */
function CookPicture() {
  // Taller than Prep on phones, where the bar would otherwise cover the last step.
  return (
    <Shot beats={COOK_BEATS} fade={false} className={cn(ON_TILE, "h-[430px] md:h-[400px]")}>
      {(step) => (
        <div className="absolute -bottom-10 left-1/2 top-7 w-[236px] -translate-x-1/2 rotate-[3deg] rounded-[38px] bg-[#171412] p-2 shadow-[0_28px_50px_-18px_rgba(14,62,110,0.65)]">
          <div className="relative h-full overflow-hidden rounded-[30px] bg-white px-4 pt-10 font-sans text-stone-900 dark:bg-[#1c1918] dark:text-stone-50">
            <span className="absolute left-1/2 top-2.5 h-5 w-16 -translate-x-1/2 rounded-full bg-[#000]" />
            <p className="font-serif text-[19px] font-bold leading-tight tracking-tight">
              {RECIPE_TITLE}
            </p>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Directions
            </p>
            <ol className="-mx-2 mt-1">
              {SALMON_STEPS.map(({ title, detail }, index) => (
                <li
                  key={title}
                  className={cn(
                    "rounded-lg px-2 py-1.5 transition-colors duration-300",
                    index === step - 1 && "bg-stone-100 dark:bg-stone-800"
                  )}
                >
                  <p className="text-[12px] font-medium">
                    <span className="tabular-nums">{index + 1}.</span> {title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-stone-600 dark:text-stone-300">
                    {detail}
                  </p>
                </li>
              ))}
            </ol>
            {/* The floating Prep and Cook bar from the phone layout. */}
            <div className="absolute inset-x-0 bottom-14 flex justify-center">
              <div className="flex gap-0.5 rounded-full border border-stone-200/80 bg-white p-1 shadow-[0_10px_24px_rgba(0,0,0,0.1)] dark:border-stone-700 dark:bg-stone-900">
                {PHONE_TABS.map(({ id, label, icon }) => (
                  <span
                    key={id}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-full px-3 text-[11px] font-semibold",
                      id === "cook"
                        ? "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-50"
                        : "text-stone-400 dark:text-stone-500"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img alt="" src={icon} draggable={false} className="size-4" />
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <Sticker
            src={foodSrc("salmon")}
            className="absolute -right-9 -top-3 size-[72px] rotate-12 md:size-[84px]"
          />
        </div>
      )}
    </Shot>
  );
}

const PICTURES: Record<HomeCooksMoment["id"], () => ReactNode> = {
  keep: KeepPicture,
  prep: PrepPicture,
  cook: CookPicture,
};

/** Decorative: the moment's title and text say what the picture shows. */
export function HomeCooksPicture({ id }: { id: HomeCooksMoment["id"] }) {
  const Picture = PICTURES[id];
  return <Picture />;
}
