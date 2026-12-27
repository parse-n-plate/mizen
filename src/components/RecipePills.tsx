import { formatMinutes, type ExampleRecipe } from "@/lib/example-recipes";
import { cn } from "@/lib/utils";

const PILL =
  "whitespace-nowrap rounded-full bg-stone-100 px-2.5 py-1 font-sans text-[13px] font-medium leading-[18px] text-stone-600 dark:bg-stone-800 dark:text-stone-300";

/** A recipe card's time and servings. */
export function RecipePills({
  recipe,
  className,
}: {
  recipe: Pick<ExampleRecipe, "minutes" | "servings">;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-1.5", className)}>
      <span className={PILL}>{formatMinutes(recipe.minutes)}</span>
      <span className={PILL}>Serves {recipe.servings}</span>
    </div>
  );
}
