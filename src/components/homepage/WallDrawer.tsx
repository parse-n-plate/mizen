"use client";

import { RecipeDrawer } from "@/components/homepage/ExampleRecipeDrawer";
import { EnsureRecipeProvider } from "@/context/RecipeContext";
import type { ExampleRecipe } from "@/lib/example-recipes";

/** The one drawer the whole carousel shares. Its own file, so it loads only when wanted. */
export default function WallDrawer({
  recipe,
  open,
  onOpenChange,
  returnFocusTo,
}: {
  recipe: ExampleRecipe;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: HTMLElement;
}) {
  return (
    <EnsureRecipeProvider>
      <RecipeDrawer
        recipe={recipe}
        open={open}
        onOpenChange={onOpenChange}
        returnFocusTo={returnFocusTo}
      />
    </EnsureRecipeProvider>
  );
}
