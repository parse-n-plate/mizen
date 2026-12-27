"use client";

import { Tabs } from "radix-ui";
import { ExampleRecipeDrawer } from "@/components/ExampleRecipeDrawer";
import { RECIPE_TABS, Sticker, foodSrc } from "@/components/FeatureThumbnails";
import { RecipePills } from "@/components/RecipePills";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import type { ExampleRecipe } from "@/lib/example-recipes";
import { RECIPE_PATTERNS, patternBackground } from "@/lib/recipe-patterns";

const noop = () => {};

const STEPS_SHOWN = 3;

const PANEL = "w-[266px] px-5 pt-1 text-[15px] outline-none";
const MORE = "pt-3.5 text-stone-500 dark:text-stone-400";

/**
 * A recipe page cropped onto its own patterned ground, for a row where each card
 * tucks under the next. Everything to read stays in the first 290px, clear of the overlap.
 */
export function RecipeDeckCard({ recipe }: { recipe: ExampleRecipe }) {
  const { title, food, ingredients, rest, steps } = recipe;
  const pattern = RECIPE_PATTERNS[food];
  return (
    <li className="h-[500px] w-[350px] shrink-0 snap-start last:w-[290px] [&:not(:first-child)]:-ml-[60px]">
      <div className="recipe-deck__card relative isolate size-full overflow-hidden rounded-[20px] shadow-[-6px_0_16px_-6px_rgb(28_25_23/0.4)]">
        {/* Stops short of the panel's corner, where its color would show as a hairline. */}
        <span
          aria-hidden
          style={{ backgroundColor: pattern.color }}
          className="absolute inset-0 -z-10 overflow-hidden [clip-path:polygon(0_0,100%_0,100%_140px,60px_140px,60px_100%,0_100%)]"
        >
          <span
            style={{ ...patternBackground(pattern), rotate: `${pattern.angle}deg` }}
            className="absolute -inset-1/2"
          />
        </span>
        <div className="flex h-[116px] w-[290px] items-center gap-3 pl-6 pr-5">
          <Sticker src={foodSrc(food)} className="size-14 shrink-0 -rotate-6" />
          <h3 className="text-balance font-serif text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-[#fff]">
            {title}
          </h3>
          <ExampleRecipeDrawer recipe={recipe} />
        </div>
        <Tabs.Root
          defaultValue="prep"
          className="absolute bottom-0 left-6 right-0 top-[116px] rounded-tl-2xl bg-white pt-5 font-sans text-stone-900 dark:bg-stone-900 dark:text-stone-50"
        >
          <RecipePills recipe={recipe} className="px-5" />
          <Tabs.List
            aria-label={title}
            className="mt-4 flex items-end border-b border-[var(--color-border-light)] px-2 dark:border-stone-700"
          >
            {RECIPE_TABS.map(({ id, label, icon }) => (
              <Tabs.Trigger
                key={id}
                value={id}
                className="folder-tab-trigger -mb-px h-11 !px-6 font-sans text-[15px] font-medium"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img alt="" src={icon} draggable={false} className="size-6" />
                {label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.Content value="prep" tabIndex={-1} className={PANEL}>
            <ul>
              {ingredients.map(({ name, amount }) => (
                <li
                  key={name}
                  className="flex h-[50px] items-center gap-2.5 border-b border-stone-100 dark:border-stone-800"
                >
                  <span aria-hidden inert className="flex">
                    <IngredientCheckbox checked={false} onChange={noop} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  <span className="shrink-0 text-stone-500 dark:text-stone-400">{amount}</span>
                </li>
              ))}
            </ul>
            <p className={MORE}>and {rest.length} more</p>
          </Tabs.Content>
          <Tabs.Content value="cook" tabIndex={-1} className={PANEL}>
            <ol>
              {steps.slice(0, STEPS_SHOWN).map(({ title: step, brief }, index) => (
                <li
                  key={step}
                  className="flex h-[74px] gap-3 border-b border-stone-100 dark:border-stone-800"
                >
                  <span
                    aria-hidden
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-stone-100 text-[13px] font-medium tabular-nums text-stone-600 mt-[9px] dark:bg-stone-800 dark:text-stone-300"
                  >
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 pt-2.5">
                    <span className="block truncate font-medium leading-[22px]">{step}</span>
                    <span
                      data-brief
                      className="line-clamp-2 text-balance text-[13px] leading-4 text-stone-500 dark:text-stone-400"
                    >
                      {brief}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            <p className={MORE}>
              and {steps.length - STEPS_SHOWN} more{" "}
              {steps.length - STEPS_SHOWN === 1 ? "step" : "steps"}
            </p>
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </li>
  );
}
