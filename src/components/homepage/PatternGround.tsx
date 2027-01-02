import type { Dish } from "@/lib/example-recipes";
import { RECIPE_PATTERNS, patternBackground } from "@/lib/recipe-patterns";
import { cn } from "@/lib/utils";

/** A dish's color and pattern, behind everything else in its `isolate` parent. */
export function PatternGround({ food, className }: { food: Dish; className?: string }) {
  const pattern = RECIPE_PATTERNS[food];
  return (
    <span
      aria-hidden
      style={{ backgroundColor: pattern.color }}
      className={cn("absolute inset-0 -z-10 overflow-hidden", className)}
    >
      <span
        style={{ ...patternBackground(pattern), rotate: `${pattern.angle}deg` }}
        className="absolute -inset-1/2"
      />
    </span>
  );
}
