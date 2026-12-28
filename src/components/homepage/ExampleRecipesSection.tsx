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
          Weeknight <InlineSticker icon="skillet-eggs" rotate={-8} size={1.1} /> dinners,
          <br />
          Sunday <InlineSticker icon="rolling-pin" rotate={8} size={1.1} /> baking
        </span>
      </h2>
      <p className="mx-auto mt-5 max-w-[30rem] text-balance text-center font-sans text-[17px] leading-7 text-stone-500 dark:text-stone-400">
        {EXAMPLES_COPY.body}
      </p>
      <RecipeWall className="-mx-6 mt-12 sm:-mx-8 sm:mt-16" />
    </section>
  );
}
