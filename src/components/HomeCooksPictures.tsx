"use client";

import { AnimatePresence, motion } from "motion/react";
import { FoodIcon, Shot, Sticker, foodSrc, type Food } from "@/components/FeatureThumbnails";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import { cn } from "@/lib/utils";

/**
 * One recipe on a phone: the Prep tab checks off each ingredient, then the Cook tab
 * walks through the steps. Plays once in view and again on hover, like the feature pictures.
 */

const EASE = [0.23, 1, 0.32, 1] as const;
const RECIPE_TITLE = "Lemon Salmon";

const INGREDIENTS: { name: string; amount: string; food: Food }[] = [
  { name: "Salmon", amount: "4 fillets", food: "salmon" },
  { name: "Lemon", amount: "1", food: "lemon" },
  { name: "Garlic", amount: "3 cloves", food: "garlic" },
  { name: "Parsley", amount: "1 handful", food: "parsley" },
];
const STEPS = [
  { title: "Season", detail: "Rub the salmon with the garlic and a pinch of salt." },
  { title: "Roast", detail: "Bake at 400\u00b0F for 12 minutes, until it flakes." },
  { title: "Finish", detail: "Squeeze over the lemon and scatter the parsley." },
];
const TABS = [
  { id: "prep", label: "Prep", icon: BRAND_ICONS_BY_ID.knife.src },
  { id: "cook", label: "Cook", icon: "/assets/icon-cook.svg" },
] as const;

/** One check per ingredient, then the switch to Cook, then one beat per step. */
const BEATS = [700, 1100, 1500, 1900, 2700, 3500, 4300] as const;
const COOK_FROM = INGREDIENTS.length + 1;

function Check({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border",
        on
          ? "border-[var(--color-blue)] bg-[var(--color-blue)] text-[#fff]"
          : "border-stone-300 dark:border-stone-600"
      )}
    >
      {on && (
        <svg viewBox="0 0 12 12" className="size-3" fill="none" aria-hidden>
          <path
            d="M2.5 6.2 5 8.5l4.5-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

/** Decorative: the section's heading and text say what the picture shows. */
export function HomeCooksPicture() {
  return (
    <Shot
      beats={BEATS}
      fade={false}
      className="h-[460px] rounded-2xl bg-[linear-gradient(#d3edff,#a3d5fb)] sm:h-[500px] dark:bg-[linear-gradient(#1d4a73,#143454)]"
    >
      {(step) => {
        const tab = step >= COOK_FROM ? "cook" : "prep";
        return (
          <div className="absolute -bottom-12 left-1/2 top-9 w-[264px] -translate-x-1/2 rotate-[-3deg] rounded-[42px] bg-[#171412] p-2 shadow-[0_28px_50px_-18px_rgba(14,62,110,0.65)]">
            <div className="relative h-full overflow-hidden rounded-[34px] bg-white px-5 pt-11 font-sans text-stone-900 dark:bg-[#1c1918] dark:text-stone-50">
              <span className="absolute left-1/2 top-2.5 h-6 w-[72px] -translate-x-1/2 rounded-full bg-[#000]" />
              <p className="font-serif text-[21px] font-bold leading-tight tracking-tight">
                {RECIPE_TITLE}
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                >
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    {tab === "prep" ? "Ingredients" : "Directions"}
                  </p>
                  {tab === "prep" ? (
                    <ul className="mt-1">
                      {INGREDIENTS.map(({ name, amount, food }, index) => {
                        const done = index < step;
                        return (
                          <li
                            key={name}
                            className="flex items-center gap-2.5 border-b border-stone-100 py-2.5 text-[13px] last:border-0 dark:border-stone-800"
                          >
                            <Check on={done} />
                            <FoodIcon food={food} className="size-5" />
                            <span
                              className={cn(
                                "flex-1 font-medium",
                                done && "text-stone-400 line-through dark:text-stone-500"
                              )}
                            >
                              {name}
                            </span>
                            <span className="text-[12px] text-stone-400 dark:text-stone-500">
                              {amount}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <ol className="-mx-2 mt-1">
                      {STEPS.map(({ title, detail }, index) => (
                        <li
                          key={title}
                          className={cn(
                            "rounded-lg px-2 py-1.5 transition-colors duration-300",
                            index === step - COOK_FROM - 1 && "bg-stone-100 dark:bg-stone-800"
                          )}
                        >
                          <p className="text-[13px] font-medium">
                            <span className="tabular-nums">{index + 1}.</span> {title}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-[17px] text-stone-600 dark:text-stone-300">
                            {detail}
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}
                </motion.div>
              </AnimatePresence>
              {/* The floating Prep and Cook bar from the phone layout. */}
              <div className="absolute inset-x-0 bottom-16 flex justify-center">
                <div className="flex gap-0.5 rounded-full border border-stone-200/80 bg-white p-1 shadow-[0_10px_24px_rgba(0,0,0,0.1)] dark:border-stone-700 dark:bg-stone-900">
                  {TABS.map(({ id, label, icon }) => (
                    <span
                      key={id}
                      className={cn(
                        "inline-flex h-9 items-center gap-1 rounded-full px-3.5 text-[12px] font-semibold transition-colors duration-200",
                        id === tab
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
              className="absolute -right-10 -top-4 size-[84px] rotate-12 sm:size-[96px]"
            />
          </div>
        );
      }}
    </Shot>
  );
}
