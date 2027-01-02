import type { ParsedRecipe } from "@/lib/types";

/** Longest title a new or renamed recipe may have. Older, longer titles stay editable. */
export const MAX_RECIPE_TITLE_LENGTH = 200;

/**
 * The rules every saved recipe must meet, shared by the Mizen app and the MCP server so a recipe
 * saved from one surface always opens in the other. Returns a message describing the first
 * problem, or `null` when the recipe can be saved.
 */
export function getRecipeSaveError(recipe: unknown): string | null {
  if (!recipe || typeof recipe !== "object") return "Recipe is missing.";
  const { title, ingredients, instructions } = recipe as Partial<ParsedRecipe>;

  if (typeof title !== "string" || !title.trim()) return "Recipe needs a title.";
  if (
    !Array.isArray(ingredients) ||
    !ingredients.some((group) => Array.isArray(group?.ingredients) && group.ingredients.length > 0)
  ) {
    return "Recipe needs at least one ingredient.";
  }
  if (!Array.isArray(instructions) || instructions.length === 0) {
    return "Recipe needs at least one step.";
  }
  return null;
}
