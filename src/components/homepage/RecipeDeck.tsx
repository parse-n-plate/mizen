"use client";

import { useRef, useState } from "react";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import AltArrowRight from "@solar-icons/react/csr/arrows/AltArrowRight";
import type { CardLook } from "@/components/homepage/ExampleRecipesSection";
import { RecipeDeckCard } from "@/components/homepage/RecipeDeckCard";
import { EnsureRecipeProvider } from "@/context/RecipeContext";
import { RecipePictureCard } from "@/components/homepage/RecipePictureCard";
import { useDragScroll } from "@/hooks/useDragScroll";
import { useReducedMotionSetting } from "@/hooks/useReducedMotionSetting";
import { EXAMPLE_RECIPES } from "@/lib/example-recipes";

const ROUND_BUTTON =
  "flex size-11 items-center justify-center rounded-full bg-stone-100 text-stone-700 transition-none hover:bg-stone-200 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mizen-blue disabled:opacity-40 disabled:hover:bg-stone-100";

/** Example recipes in a row to swipe or drag through, each card tucked under the next. */
export default function RecipeDeck({ look }: { look: CardLook }) {
  const Card = look === "picture" ? RecipePictureCard : RecipeDeckCard;
  const scrollerRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotionSetting();
  useDragScroll(scrollerRef, reduceMotion);
  const [edge, setEdge] = useState<"start" | "middle" | "end">("start");

  const go = (by: number) => {
    const scroller = scrollerRef.current;
    const [first, second] = scroller?.children ?? [];
    if (!scroller || !first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    scroller.scrollTo({
      left: (Math.round(scroller.scrollLeft / step) + by) * step,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <EnsureRecipeProvider>
      {/* Runs to both edges of the screen, starting in line with the page's column. */}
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
        className="hd-deck select-none data-dragging:cursor-grabbing -mx-6 mt-5 flex snap-x snap-mandatory scroll-px-6 overflow-x-auto overscroll-x-contain px-6 py-7 [scrollbar-width:none] sm:-mx-8 sm:mt-7 sm:scroll-px-[max(2rem,calc(50%-560px))] sm:px-[max(2rem,calc(50%-528px))] [&::-webkit-scrollbar]:hidden"
      >
        {EXAMPLE_RECIPES.map((recipe) => (
          <Card key={recipe.title} recipe={recipe} />
        ))}
      </ul>
      <div className="mx-auto flex w-full max-w-[1120px] justify-center gap-2 md:justify-end">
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
    </EnsureRecipeProvider>
  );
}
