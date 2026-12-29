import { InlineSticker } from "@/components/NoteStickers";
import { RecipeWall } from "@/components/homepage/RecipeCards";
import { EXAMPLES_COPY } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/** Example recipes, as cards drifting past. */
export function ExampleRecipesSection({
  className,
  headingClassName,
}: {
  className?: string;
  headingClassName?: string;
}) {
  return (
    <section
      aria-labelledby="examples-heading"
      className={cn(
        "overflow-x-clip py-[calc(4rem*var(--home-spacing,1))] sm:py-[calc(6rem*var(--home-spacing,1))]",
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
      <RecipeWall className="-mx-6 mt-12 sm:-mx-8 sm:mt-16" />
    </section>
  );
}
