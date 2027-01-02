import dynamic from "next/dynamic";
import { SwapSticker } from "@/components/NoteStickers";
import RecipeDeck from "@/components/homepage/RecipeDeck";
import { EXAMPLES_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

// Loaded only when chosen in the tuning panel, so visitors never download it.
const RecipeWall = dynamic(() =>
  import("@/components/homepage/RecipeCards").then((module) => module.RecipeWall)
);

/** Cards drifting past, or a row of overlapping cards that lift under the pointer. */
export type RecipesLayout = "carousel" | "cards";
/** What the dishes sit on, in both layouts: the recipe's own pattern, or a plain color. */
export type CardLook = "pattern" | "picture";

/** Example recipes. */
export function ExampleRecipesSection({
  layout,
  cardLook,
  className,
  headingClassName,
}: {
  layout: RecipesLayout;
  cardLook: CardLook;
  className?: string;
  headingClassName?: string;
}) {
  return (
    <section
      aria-labelledby="examples-heading"
      className={cn(
        "flex min-h-svh flex-col justify-center overflow-x-clip py-[calc(4rem*var(--home-spacing,1))]",
        // The card row fills a phone screen, so the heading needs room under the corner button.
        layout === "cards" && "max-lg:pt-[calc(6rem*var(--home-spacing,1))]",
        className
      )}
    >
      <h2 id="examples-heading" className={headingClassName}>
        <span className="sr-only">{EXAMPLES_COPY.heading}</span>
        <span aria-hidden>
          {/* Two lines, or three on phones, so "bread" is never left on its own. */}
          Keep everything <br className="sm:hidden" />
          from <br className="hidden sm:inline" />
          tacos to <br className="sm:hidden" />
          <span className="whitespace-nowrap">
            <SwapSticker
              icon="rolling-pin"
              swaps={["taco", "pie", "bread"]}
              rotate={8}
              size={1.1}
            />{" "}
            banana bread
          </span>
        </span>
      </h2>
      {layout === "cards" ? (
        <RecipeDeck look={cardLook} />
      ) : (
        <RecipeWall look={cardLook} className="-mx-6 mt-12 sm:-mx-8 sm:mt-14" />
      )}
    </section>
  );
}
