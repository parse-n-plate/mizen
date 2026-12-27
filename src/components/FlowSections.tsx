"use client";

import type { ReactNode } from "react";
import { ExampleRecipesSection } from "@/components/ExampleRecipesSection";
import { FeatureBoard, FeatureCard } from "@/components/FeatureExplorer";
import {
  FoodIcon,
  ImportShot,
  RecipeTabsBar,
  Shot,
  Sticker,
  Surface,
  type Food,
} from "@/components/FeatureThumbnails";
import {
  BoilPicture,
  ServePicture,
  SimmerPicture,
  SlicePicture,
} from "@/components/heroes/StepPictures";
import { ImportSection } from "@/components/ImportSection";
import { InlineSticker } from "@/components/NoteStickers";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import type { HomepageFlow } from "@/lib/homepage-layout";
import { FLOW_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";
import "@/components/heroes/heroes.css";

/** Draft page flows: the sections between the hero and the about note, one order per story. */

const BODY =
  "text-balance font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400 mx-auto mt-5 max-w-[26rem] md:mx-0";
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
const STEPS: { title: string; detail: string; Picture: () => ReactNode }[] = [
  { title: "Slice the garlic", detail: "Cut 4 cloves as thin as you can.", Picture: SlicePicture },
  { title: "Boil the spaghetti", detail: "Cook 12 oz for 9 minutes.", Picture: BoilPicture },
  { title: "Simmer the tomatoes", detail: "Stir until they burst.", Picture: SimmerPicture },
  { title: "Toss and serve", detail: "Top it with parsley.", Picture: () => <ServePicture /> },
];

type PictureProps = {
  className?: string;
  /** Centers the app in a broad picture on desktop. */
  wide?: boolean;
};

function RecipeCard({
  tab,
  wide,
  children,
}: {
  tab: "prep" | "cook";
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <Surface
      className={cn(
        "inset-x-5 top-7 h-[560px] overflow-hidden pt-5 md:inset-x-6 md:top-8",
        wide &&
          "md:inset-x-[17%] md:top-10 md:[zoom:1.15] min-[1120px]:inset-x-[14%] min-[1120px]:[zoom:1.42]"
      )}
    >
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

function PrepShot({ className, wide }: PictureProps) {
  return (
    <Shot
      beats={PREP_BEATS}
      loopTo={0}
      className={className}
      front={
        wide
          ? () => (
              <Sticker
                src={BRAND_ICONS_BY_ID["cutting-board"].src}
                className="absolute right-3 top-3 h-[84px] rotate-12 md:right-[11%] md:top-5 md:h-[136px] min-[1120px]:right-[8%] min-[1120px]:h-[172px]"
              />
            )
          : undefined
      }
    >
      {(step) => (
        <RecipeCard tab="prep" wide={wide}>
          <ul className="px-6 pt-1">
            {INGREDIENTS.map(({ name, amount, food }, index) => (
              <li
                key={name}
                className="flex h-[58px] items-center gap-3 border-t border-stone-100 text-[17px] first:border-t-0 dark:border-stone-800"
              >
                <IngredientCheckbox checked={index < step} onChange={noop} />
                <FoodIcon food={food} />
                <span
                  className={cn("flex-1", index < step && "text-stone-400 dark:text-stone-500")}
                >
                  {name}
                </span>
                <span className="text-stone-500 dark:text-stone-400">{amount}</span>
              </li>
            ))}
          </ul>
        </RecipeCard>
      )}
    </Shot>
  );
}

const COOK_BEATS = [1400, 3200, 5000] as const;

function CookShot({ className, wide }: PictureProps) {
  return (
    <Shot
      beats={COOK_BEATS}
      loopTo={0}
      className={className}
      front={
        wide
          ? () => (
              <Sticker
                src={BRAND_ICONS_BY_ID.pot.src}
                className="absolute right-1 top-3 h-[76px] rotate-6 md:right-[11%] md:top-5 md:h-[128px] min-[1120px]:right-[8%] min-[1120px]:h-[162px]"
              />
            )
          : undefined
      }
    >
      {(step) => (
        <RecipeCard tab="cook" wide={wide}>
          <ol
            style={{ transform: `translateY(calc(var(--step) * ${-step}))` }}
            className={cn(
              "px-6 transition-transform duration-[900ms] ease-[cubic-bezier(0.4,0,0.1,1)] [--step:300px] motion-reduce:transition-none",
              wide && "md:[--step:244px]"
            )}
          >
            {STEPS.map(({ title, detail, Picture }, index) => (
              <li
                key={title}
                className={cn(
                  "h-[var(--step)] border-b border-stone-100 pt-4 dark:border-stone-800 [&_svg]:!mt-3 [&_svg]:!h-[196px] [&_svg]:!w-full",
                  wide &&
                    "md:flex md:items-center md:justify-between md:gap-6 md:pt-0 md:[&_svg]:!mt-0 md:[&_svg]:!h-[208px] md:[&_svg]:!w-[300px]"
                )}
              >
                <div>
                  <p className="text-[18px] font-semibold leading-6">
                    {index + 1}. {title}
                  </p>
                  <p className="text-[16px] leading-6 text-stone-500 dark:text-stone-400">
                    {detail}
                  </p>
                </div>
                <Picture />
              </li>
            ))}
          </ol>
        </RecipeCard>
      )}
    </Shot>
  );
}

type SectionProps = { className?: string; headingClassName?: string };

/** Copy beside one picture. `flip` puts the picture first on desktop. */
function Split({
  id,
  copy,
  heading,
  picture,
  flip,
  className,
  headingClassName,
}: SectionProps & {
  id: string;
  copy: { heading: string; body: string };
  heading: ReactNode;
  picture: ReactNode;
  flip?: boolean;
}) {
  return (
    <section aria-labelledby={id} className={cn("py-16 sm:py-24", className)}>
      <div className="mx-auto grid max-w-[960px] items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className={cn("text-center md:text-left", flip && "md:order-2")}>
          <h2 id={id} className={cn(headingClassName, "md:text-left")}>
            <span className="sr-only">{copy.heading}</span>
            <span aria-hidden>{heading}</span>
          </h2>
          <p className={BODY}>{copy.body}</p>
        </div>
        {picture}
      </div>
    </section>
  );
}

function YourWay({
  ids,
  className,
  headingClassName,
}: SectionProps & { ids: Parameters<typeof FeatureBoard>[0]["ids"] }) {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className={cn("scroll-mt-6 py-16 sm:py-24", className)}
    >
      <h2 id="features-heading" className={headingClassName}>
        <span className="sr-only">{FLOW_COPY.yourWay.heading}</span>
        <span aria-hidden>
          Cook <InlineSticker icon="pan" rotate={-8} size={1.15} align={-0.34} /> it your way
        </span>
      </h2>
      <FeatureBoard ids={ids} />
    </section>
  );
}

const THREE = [
  { ...FLOW_COPY.three.save, Picture: () => <ImportShot small className="h-full" /> },
  { ...FLOW_COPY.three.prep, Picture: () => <PrepShot className="h-full" /> },
  { ...FLOW_COPY.three.cook, Picture: () => <CookShot className="h-full" /> },
];

function ThreeCards({ className, headingClassName }: SectionProps) {
  return (
    <section aria-labelledby="three-heading" className={cn("py-16 sm:py-24", className)}>
      <h2 id="three-heading" className={headingClassName}>
        <span className="sr-only">{FLOW_COPY.three.heading}</span>
        <span aria-hidden>
          From saved <InlineSticker icon="cutting-board" rotate={-6} /> to served
        </span>
      </h2>
      <ul className="mx-auto mt-12 grid max-w-[440px] gap-10 sm:mt-16 md:max-w-[1120px] md:grid-cols-3 md:gap-6">
        {THREE.map(({ title, body, Picture }) => (
          <li key={title}>
            <div className="h-[380px] overflow-hidden rounded-[20px]">
              <Picture />
            </div>
            <h3 className="mt-5 font-serif text-[24px] font-semibold leading-tight tracking-[-0.01em] text-stone-950 dark:text-stone-50">
              {title}
            </h3>
            <p className="mt-1.5 text-balance font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
              {body}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One verb, one line and one broad picture. Each has its own ground, so the three don't blur together. */
const WIDE = "h-[400px] rounded-[20px] md:h-[480px] min-[1120px]:h-[620px]";
const STEP_SECTIONS = [
  {
    id: "save-heading",
    copy: FLOW_COPY.steps.save,
    heading: (
      <>
        Save <InlineSticker icon="book" rotate={-6} align={-0.22} /> it
      </>
    ),
    picture: <ImportShot wide className={WIDE} />,
  },
  {
    id: "prep-heading",
    copy: FLOW_COPY.steps.prep,
    heading: (
      <>
        Prep <InlineSticker icon="knife" rotate={-6} size={1.25} align={-0.4} gap={-0.04} /> it
      </>
    ),
    picture: (
      <PrepShot
        wide
        className={cn(
          WIDE,
          "bg-[linear-gradient(#e4f5ec,#c3e6d3)] dark:bg-[linear-gradient(#24503c,#17352a)]"
        )}
      />
    ),
  },
  {
    id: "cook-heading",
    copy: FLOW_COPY.steps.cook,
    heading: (
      <>
        Cook <InlineSticker icon="pan" rotate={-8} size={1.15} align={-0.34} /> it
      </>
    ),
    picture: (
      <CookShot
        wide
        className={cn(
          WIDE,
          "bg-[linear-gradient(#fff4cc,#ffe39a)] dark:bg-[linear-gradient(#5c4a1c,#3a2f14)]"
        )}
      />
    ),
  },
];

function StepSections({ className, headingClassName }: SectionProps) {
  return STEP_SECTIONS.map(({ id, copy, heading, picture }) => (
    <section key={id} aria-labelledby={id} className={cn("py-12 sm:py-20", className)}>
      <h2 id={id} className={headingClassName}>
        <span className="sr-only">{copy.heading}</span>
        <span aria-hidden>{heading}</span>
      </h2>
      <p className="mx-auto mt-4 max-w-[28rem] text-balance text-center font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
        {copy.body}
      </p>
      <div className="mx-auto mt-10 max-w-[1120px] sm:mt-12">{picture}</div>
    </section>
  ));
}

export function FlowSections({
  flow,
  ...section
}: SectionProps & { flow: Exclude<HomepageFlow, "current"> }) {
  if (flow === "recipe") {
    return (
      <>
        <ImportSection {...section} />
        <Split
          {...section}
          id="prep-heading"
          copy={FLOW_COPY.prep}
          heading={
            <>
              Everything <InlineSticker icon="cutting-board" rotate={-6} /> set
              <br />
              out before you start
            </>
          }
          picture={<PrepShot className="h-[380px] rounded-[20px] md:h-[480px]" />}
          flip
        />
        <Split
          {...section}
          id="cook-heading"
          copy={FLOW_COPY.cook}
          heading={
            <>
              One step
              <br />
              at a <InlineSticker icon="egg-timer" rotate={8} /> time
            </>
          }
          picture={<CookShot className="h-[420px] rounded-[20px] md:h-[480px]" />}
        />
        <YourWay {...section} ids={["units", "edit", "servings"]} />
      </>
    );
  }
  if (flow === "keep") {
    return (
      <>
        <ImportSection {...section} body={FLOW_COPY.scattered}>
          <FeatureCard id="photo" className="mt-12 md:mt-20" />
        </ImportSection>
        <ExampleRecipesSection {...section} layout="wall" />
        <YourWay {...section} ids={["servings", "units", "prep-notes", "edit"]} />
      </>
    );
  }
  return (
    <>
      {flow === "steps" ? <StepSections {...section} /> : <ThreeCards {...section} />}
      <ExampleRecipesSection {...section} layout="wall" />
    </>
  );
}
