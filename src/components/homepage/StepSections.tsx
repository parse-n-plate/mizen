"use client";

import type { ReactNode } from "react";
import {
  FoodIcon,
  ImportShot,
  RecipeTabsBar,
  Shot,
  Sticker,
  Surface,
  type Food,
} from "@/components/homepage/AppPictures";
import { SwapSticker } from "@/components/NoteStickers";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import { STEPS_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";
import "./homepage.css";

/** Save, prep, cook: one section each, following the same recipe from saved to served. */

const noop = () => {};

/** The recipe the add bar ends on, so the page can follow it from saved to served. */
const TITLE = "Garlic Spaghetti";
const INGREDIENTS: { name: string; amount: string; food: Food }[] = [
  { name: "Spaghetti", amount: "12 oz", food: "spaghetti" },
  { name: "Tomatoes", amount: "2 cups", food: "tomato" },
  { name: "Garlic", amount: "4 cloves", food: "garlic" },
  { name: "Olive oil", amount: "1/4 cup", food: "olive-oil" },
  { name: "Parsley", amount: "1 handful", food: "parsley" },
];
/**
 * The photos are from Unsplash, under its license: garlic by Sehajpal Singh, spaghetti by
 * Christine Sandu, tomatoes by Filipp Romanovski, and the plate from
 * unsplash.com/photos/-9UJTnXpUXM.
 */
const STEPS: { title: string; detail: string; photo: string }[] = [
  {
    title: "Chop the garlic",
    detail: "Chop 4 cloves as fine as you can.",
    photo: "/assets/steps/chop-garlic.webp",
  },
  {
    title: "Boil the spaghetti",
    detail: "Cook 12 oz for 9 minutes.",
    photo: "/assets/steps/boil-spaghetti.webp",
  },
  {
    title: "Simmer the tomatoes",
    detail: "Stir until they burst.",
    photo: "/assets/steps/simmer-tomatoes.webp",
  },
  {
    title: "Toss and serve",
    detail: "Top it with parsley.",
    photo: "/assets/steps/serve-spaghetti.webp",
  },
];

type PictureProps = { className?: string };

function RecipeCard({ tab, children }: { tab: "prep" | "cook"; children: ReactNode }) {
  return (
    <Surface className="inset-x-5 top-7 h-[560px] overflow-hidden pt-5 md:inset-x-[17%] md:top-10 md:[zoom:1.15] min-[1120px]:inset-x-[14%] min-[1120px]:[@media(min-height:900px)]:[zoom:1.42]">
      <p className="px-6 font-serif text-[23px] font-bold leading-[1.15] tracking-tight md:text-[28px]">
        {TITLE}
      </p>
      <RecipeTabsBar active={tab} className="mt-4" />
      {/* Clips the steps, so they pass under the tabs instead of over the title. */}
      <div className="h-full overflow-hidden">{children}</div>
    </Surface>
  );
}

const PREP_BEATS = [700, 1200, 1700] as const;

function PrepShot({ className }: PictureProps) {
  return (
    <Shot
      beats={PREP_BEATS}
      loopTo={0}
      className={className}
      front={() => (
        <Sticker
          src={BRAND_ICONS_BY_ID["cutting-board"].src}
          className="absolute right-3 top-3 h-[84px] rotate-12 md:right-[11%] md:top-5 md:h-[136px] min-[1120px]:right-[8%] min-[1120px]:h-[172px]"
        />
      )}
    >
      {(step) => (
        <RecipeCard tab="prep">
          <ul className="px-6 pt-1">
            {INGREDIENTS.map(({ name, amount, food }, index) => (
              <li
                key={name}
                className="flex h-[58px] items-center gap-3 border-t border-stone-100 text-[17px] first:border-t-0"
              >
                <IngredientCheckbox checked={index < step} onChange={noop} />
                <FoodIcon food={food} />
                <span className={cn("flex-1", index < step && "text-stone-400")}>{name}</span>
                <span className="text-stone-500">{amount}</span>
              </li>
            ))}
          </ul>
        </RecipeCard>
      )}
    </Shot>
  );
}

const COOK_BEATS = [1400, 3200, 5000] as const;

function CookShot({ className }: PictureProps) {
  return (
    <Shot
      beats={COOK_BEATS}
      loopTo={0}
      className={className}
      front={() => (
        <Sticker
          src={BRAND_ICONS_BY_ID.pot.src}
          className="absolute right-1 top-3 h-[76px] rotate-6 md:right-[11%] md:top-5 md:h-[128px] min-[1120px]:right-[8%] min-[1120px]:h-[162px]"
        />
      )}
    >
      {(step) => (
        <RecipeCard tab="cook">
          <ol
            style={{ transform: `translateY(calc(var(--step) * ${-step}))` }}
            className="px-6 transition-transform duration-[900ms] ease-[cubic-bezier(0.4,0,0.1,1)] [--step:300px] motion-reduce:transition-none md:[--step:244px]"
          >
            {STEPS.map(({ title, detail, photo }, index) => (
              <li
                key={title}
                className="h-[var(--step)] pt-4 md:flex md:items-center md:justify-between md:gap-6 md:pt-0"
              >
                <div>
                  <p className="text-[18px] font-semibold leading-6">
                    {index + 1}. {title}
                  </p>
                  <p className="text-[16px] leading-6 text-stone-500">{detail}</p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  src={photo}
                  loading="lazy"
                  draggable={false}
                  className="mt-3 h-[196px] w-full shrink-0 rounded-[14px] object-cover md:mt-0 md:h-[208px] md:w-[300px]"
                />
              </li>
            ))}
          </ol>
        </RecipeCard>
      )}
    </Shot>
  );
}

type SectionProps = { className?: string; headingClassName?: string };

/**
 * One title and one broad picture each, on its own ground so the three don't blur together.
 * The pictures take the height the title leaves, so each section is one screen. They stop
 * growing before the recipe cards inside them would end in view,
 * and those cards are drawn smaller on short, wide screens so a whole step still shows.
 */
const WIDE =
  "h-[clamp(380px,100svh_-_17rem,500px)] rounded-[20px] md:h-[clamp(420px,100svh_-_18.5rem,600px)] min-[1120px]:h-[clamp(420px,100svh_-_18.5rem,720px)]";
const STEP_SECTIONS = [
  {
    id: "save-heading",
    copy: STEPS_COPY.save,
    heading: (
      <>
        Save any{" "}
        <SwapSticker
          icon="book"
          swaps={["greek-salad", "sushi", "cookie"]}
          rotate={-6}
          align={-0.22}
        />{" "}
        recipe,
        <br />
        cook it step by step
      </>
    ),
    picture: <ImportShot className={WIDE} />,
  },
  {
    id: "prep-heading",
    copy: STEPS_COPY.prep,
    heading: (
      <>
        A home for the
        <br />
        recipes you{" "}
        <SwapSticker
          icon="knife"
          swaps={["cutting-board", "measuring-cup", "whisk"]}
          fit={0.85}
          rotate={-6}
          size={1.25}
          align={-0.4}
          gap={-0.04}
        />{" "}
        cook
      </>
    ),
    picture: <PrepShot className={cn(WIDE, "bg-[linear-gradient(#e4f5ec,#c3e6d3)]")} />,
  },
  {
    id: "cook-heading",
    copy: STEPS_COPY.cook,
    heading: (
      <>
        Cook{" "}
        <SwapSticker
          icon="pan"
          swaps={["skillet-eggs", "egg-timer", "salt-shaker"]}
          fit={0.9}
          rotate={-8}
          size={1.15}
          align={-0.34}
        />{" "}
        without
        <br />
        losing your place
      </>
    ),
    picture: <CookShot className={cn(WIDE, "bg-[linear-gradient(#fff4cc,#ffe39a)]")} />,
  },
];

export function StepSections({ className, headingClassName }: SectionProps) {
  return STEP_SECTIONS.map(({ id, copy, heading, picture }) => (
    <section
      key={id}
      aria-labelledby={id}
      className={cn(
        "flex min-h-svh flex-col justify-center py-[calc(5rem*var(--home-spacing,1))] sm:py-[calc(4rem*var(--home-spacing,1))]",
        className
      )}
    >
      <h2 id={id} className={headingClassName}>
        <span className="sr-only">{copy.heading}</span>
        <span aria-hidden>{heading}</span>
      </h2>
      <div className="mx-auto mt-10 w-full max-w-[1120px] sm:mt-12">{picture}</div>
    </section>
  ));
}
