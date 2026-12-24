"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import {
  FoodIcon,
  RecipeTabsBar,
  Shot,
  Sticker,
  Surface,
  foodSrc,
  group,
  ingredientIcon,
  type Food,
} from "@/components/FeatureThumbnails";
import { IngredientList } from "@/components/IngredientList";
import { StepList } from "@/components/StepList";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import type { HomeCooksMoment } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/**
 * One recipe followed from the library, through Prep, to Cook. The tile supplies
 * the background, so these sit on nothing. Each plays once in view and again on
 * hover, like the feature pictures.
 */

const EASE = [0.23, 1, 0.32, 1] as const;
const ON_TILE = "bg-none dark:bg-none";
const noop = () => {};
const RECIPE_TITLE = "Lemon Salmon";

/* ── Keep every recipe here: tonight's recipe is picked from the library ── */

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
                  "w-[136px] shrink-0 md:w-[150px] rounded-2xl bg-white p-2 text-stone-900 dark:bg-stone-900 dark:text-stone-50",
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
const SALMON = group("Main", [
  ["4", "fillets", "salmon"],
  ["1", "", "lemon"],
  ["3", "cloves", "garlic"],
  ["1", "handful", "parsley"],
]);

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

/* ── Then cook: the same page flips to the Cook tab ── */

const COOK_BEATS = [900] as const;
const SALMON_STEPS = [
  { title: "Season", detail: "Rub the salmon with the garlic and a pinch of salt." },
  { title: "Roast", detail: "Bake at 400\u00b0F for 12 minutes, until it flakes." },
  { title: "Finish", detail: "Squeeze over the lemon and scatter the parsley." },
];

function CookPicture() {
  return (
    <Shot beats={COOK_BEATS} fade={false} className={cn(ON_TILE, PAGE_HEIGHT)}>
      {(step) => (
        <RecipePage
          tab={step > 0 ? "cook" : "prep"}
          sticker={
            <Sticker
              src={foodSrc("salmon")}
              className="absolute -right-3 -top-4 size-[76px] rotate-6 md:-right-5 md:size-[96px]"
            />
          }
        >
          {step > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="px-6 pt-1.5 md:px-3 [&>div>div:first-child]:hidden"
            >
              <StepList steps={SALMON_STEPS} />
            </motion.div>
          ) : (
            <div className="px-6 pt-1.5 md:px-3 [&>div>div:first-child]:hidden [&_.ingredient-group-accordion>div:first-child]:hidden">
              <IngredientList
                groups={SALMON}
                checkedItems={new Set(["Main-0", "Main-1", "Main-2", "Main-3"])}
                onCheckedItemsChange={noop}
                renderIcon={ingredientIcon}
              />
            </div>
          )}
        </RecipePage>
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
