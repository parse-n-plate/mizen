import dynamic from "next/dynamic";
import { InlineSticker } from "@/components/NoteStickers";
import { RecipeWall } from "@/components/homepage/RecipeCards";
import { EXAMPLES_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

// Loaded only when chosen in the tuning panel, so visitors never download it.
const RecipeDeck = dynamic(() => import("@/components/homepage/RecipeDeck"));

/** Cards drifting past, or a row of overlapping cards that lift under the pointer. */
export type RecipesLayout = "carousel" | "cards";

/** Example recipes. */
export function ExampleRecipesSection({
  layout,
  className,
  headingClassName,
}: {
  layout: RecipesLayout;
  className?: string;
  headingClassName?: string;
}) {
  return (
    <section
      aria-labelledby="examples-heading"
      className={cn(
        "flex min-h-svh flex-col justify-center overflow-x-clip py-[calc(4rem*var(--home-spacing,1))]",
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
            <InlineSticker icon="rolling-pin" rotate={8} size={1.1} /> banana bread
          </span>
        </span>
      </h2>
      {layout === "cards" ? (
        <RecipeDeck />
      ) : (
        <RecipeWall className="-mx-6 mt-12 sm:-mx-8 sm:mt-14" />
      )}
    </section>
  );
}
