"use client";

import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import AltArrowRight from "@solar-icons/react/csr/arrows/AltArrowRight";
import { Sticker, foodSrc } from "@/components/FeatureThumbnails";
import { InlineSticker } from "@/components/NoteStickers";
import { MovingRecipes } from "@/components/heroes/RecipeCards";
import { RecipeDeckCard } from "@/components/RecipeDeckCard";
import { RecipePills } from "@/components/RecipePills";
import { EXAMPLE_RECIPES, type ExampleRecipe } from "@/lib/example-recipes";
import type { ExamplesLayout } from "@/lib/homepage-layout";
import { EXAMPLES_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

const ROUND_BUTTON =
  "flex size-11 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition-none hover:bg-stone-200 hover:text-stone-950 disabled:opacity-40 disabled:hover:bg-stone-100 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 dark:hover:text-stone-50 dark:disabled:hover:bg-stone-800";

/** Draft: example recipes, as a row to swipe through or as cards drifting past. */
export function ExampleRecipesSection({
  layout,
  className,
  headingClassName,
}: {
  layout: Exclude<ExamplesLayout, "off">;
  className?: string;
  headingClassName?: string;
}) {
  const swipes = layout === "carousel" || layout === "deck";
  return (
    <section
      aria-labelledby="examples-heading"
      className={cn("overflow-x-clip py-16 sm:py-24", className)}
    >
      <h2 id="examples-heading" className={headingClassName}>
        <span className="sr-only">{EXAMPLES_COPY.heading}</span>
        <span aria-hidden>
          Weeknight <InlineSticker icon="skillet-eggs" rotate={-8} size={1.1} /> dinners,
          <br />
          Sunday <InlineSticker icon="rolling-pin" rotate={8} size={1.1} /> baking
        </span>
      </h2>
      <p className="mx-auto mt-5 max-w-[30rem] text-balance text-center font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
        {swipes ? EXAMPLES_COPY.body : EXAMPLES_COPY.movingBody}
      </p>
      {swipes ? (
        <Carousel deck={layout === "deck"} />
      ) : (
        <MovingRecipes layout={layout} className="-mx-6 mt-12 sm:-mx-8 sm:mt-16" />
      )}
    </section>
  );
}

function Carousel({ deck }: { deck: boolean }) {
  const Card = deck ? RecipeDeckCard : ExampleCard;
  const scrollerRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const [edge, setEdge] = useState<"start" | "middle" | "end">("start");

  const go = (by: number) => {
    const scroller = scrollerRef.current;
    const [first, second] = scroller?.children ?? [];
    if (!scroller || !first || !second) return;
    const step = (second as HTMLElement).offsetLeft - (first as HTMLElement).offsetLeft;
    scroller.scrollTo({
      left: (Math.round(scroller.scrollLeft / step) + by) * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <>
      {/* Runs to both edges of the screen, starting in line with the page's column: 960px, or 1120px for the deck. */}
      <ul
        ref={scrollerRef}
        tabIndex={0}
        aria-label="Example recipes"
        onScroll={(event) => {
          const { scrollLeft, scrollWidth, clientWidth } = event.currentTarget;
          setEdge(
            scrollLeft <= 2
              ? "start"
              : scrollLeft + clientWidth >= scrollWidth - 2
                ? "end"
                : "middle"
          );
        }}
        className={cn(
          "-mx-6 flex snap-x snap-mandatory scroll-px-6 overflow-x-auto overscroll-x-contain px-6 [scrollbar-width:none] sm:-mx-8 [&::-webkit-scrollbar]:hidden",
          deck
            ? "recipe-deck mt-5 py-7 sm:mt-9 sm:scroll-px-[max(2rem,calc(50%-560px))] sm:px-[max(2rem,calc(50%-528px))]"
            : "mt-12 gap-3 sm:mt-16 sm:scroll-px-[max(2rem,calc(50%-480px))] sm:px-[max(2rem,calc(50%-448px))] md:gap-5"
        )}
      >
        {EXAMPLE_RECIPES.map((recipe) => (
          <Card key={recipe.title} recipe={recipe} />
        ))}
      </ul>
      <div
        className={cn(
          "mx-auto flex justify-center gap-2 md:justify-end",
          deck ? "mt-3 max-w-[1120px] md:mt-5" : "mt-6 max-w-[960px] md:mt-8"
        )}
      >
        <button
          type="button"
          aria-label="Previous recipes"
          disabled={edge === "start"}
          onClick={() => go(-1)}
          className={ROUND_BUTTON}
        >
          <AltArrowLeft size={20} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="More recipes"
          disabled={edge === "end"}
          onClick={() => go(1)}
          className={ROUND_BUTTON}
        >
          <AltArrowRight size={20} aria-hidden />
        </button>
      </div>
    </>
  );
}

function ExampleCard({ recipe }: { recipe: ExampleRecipe }) {
  const { title, food, color, ingredients, rest } = recipe;
  return (
    <li className="flex w-[78%] max-w-[300px] shrink-0 snap-start flex-col rounded-[20px] border border-stone-200 bg-white p-2 md:w-[300px] dark:border-stone-800 dark:bg-stone-900">
      <div className={cn("flex h-[190px] items-center justify-center rounded-xl", color)}>
        <Sticker src={foodSrc(food)} className="size-[124px] -rotate-6" />
      </div>
      <div className="px-3 pb-4 pt-5 font-sans">
        <h3 className="font-serif text-[21px] font-semibold leading-tight tracking-[-0.01em] text-stone-950 dark:text-stone-50">
          {title}
        </h3>
        <RecipePills recipe={recipe} className="mt-2.5" />
        <ul className="mt-4 border-t border-stone-100 text-[15px] dark:border-stone-800">
          {ingredients.map(({ name, amount }) => (
            <li
              key={name}
              className="flex justify-between gap-3 border-b border-stone-100 py-2.5 dark:border-stone-800"
            >
              <span className="truncate text-stone-800 dark:text-stone-200">{name}</span>
              <span className="shrink-0 text-stone-500 dark:text-stone-400">{amount}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[15px] text-stone-500 dark:text-stone-400">
          and {rest.length} more
        </p>
      </div>
    </li>
  );
}
