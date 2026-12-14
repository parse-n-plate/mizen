import { getRecipeSaveError } from "@/lib/recipes/validation";
import { RecipeToolError } from "./errors";
import {
  applyRecipeChanges,
  flattenIngredients,
  formatIngredientLine,
  recipeFromCreateInput,
  toRecipeOutput,
  type CreateRecipeInput,
  type RecipeChanges,
  type RecipeOutput,
} from "./recipe-format";
import type { RecipeStore } from "./store";

export type SearchField = "title" | "ingredient" | "any";

export interface SearchMatch {
  id: string;
  title: string;
  matching_ingredients: string[];
  revision: number;
  updated_at: string;
  url?: string;
}

export interface SearchResult {
  recipes: SearchMatch[];
  total_matches: number;
}

export const DEFAULT_SEARCH_LIMIT = 10;
export const MAX_SEARCH_LIMIT = 50;
const MAX_SNIPPETS = 5;

function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/**
 * The recipe actions agents can take. Transports and tool registration live elsewhere, so every
 * client gets the same behavior.
 */
export class RecipeOperations {
  constructor(
    private readonly store: RecipeStore,
    private readonly appUrl?: string
  ) {}

  private recipeUrl(slug: string): string | undefined {
    return this.appUrl ? `${this.appUrl.replace(/\/+$/, "")}/r/${slug}` : undefined;
  }

  async search(
    query: string,
    field: SearchField = "any",
    limit = DEFAULT_SEARCH_LIMIT
  ): Promise<SearchResult> {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const rows = await this.store.list();

    const found: SearchMatch[] = [];
    for (const row of rows) {
      const title = typeof row.recipe?.title === "string" ? row.recipe.title : "";
      const lines = flattenIngredients(row.recipe).map(formatIngredientLine);
      const foldedTitle = field === "ingredient" ? "" : fold(title);
      const foldedLines = field === "title" ? [] : lines.map(fold);

      // Every word must appear in the title or in some ingredient, in any combination, so
      // "lemon chicken" finds a chicken recipe that lists lemon.
      const isMatch = words.every(
        (word) => foldedTitle.includes(word) || foldedLines.some((line) => line.includes(word))
      );
      if (!isMatch) continue;

      const ingredientHits = lines.filter((_line, index) =>
        words.some((word) => foldedLines[index]?.includes(word))
      );
      const url = this.recipeUrl(row.slug);
      found.push({
        id: row.id,
        title,
        matching_ingredients: ingredientHits.slice(0, MAX_SNIPPETS),
        revision: row.revision,
        updated_at: row.updated_at,
        ...(url ? { url } : {}),
      });
    }

    const bounded = Math.min(Math.max(1, Math.floor(limit)), MAX_SEARCH_LIMIT);
    return { recipes: found.slice(0, bounded), total_matches: found.length };
  }

  async get(recipeId: string): Promise<RecipeOutput> {
    const row = await this.store.get(recipeId);
    if (!row) throw notFound(recipeId);
    return toRecipeOutput(row, this.appUrl);
  }

  async create(input: CreateRecipeInput): Promise<RecipeOutput> {
    const recipe = recipeFromCreateInput(input);
    const problem = getRecipeSaveError(recipe);
    if (problem) throw new RecipeToolError("validation_error", problem);
    return toRecipeOutput(await this.store.create(recipe), this.appUrl);
  }

  async update(
    recipeId: string,
    expectedRevision: number,
    changes: RecipeChanges
  ): Promise<RecipeOutput> {
    if (Object.values(changes).every((value) => value === undefined)) {
      throw new RecipeToolError("validation_error", "changes must include at least one field.");
    }

    const current = await this.store.get(recipeId);
    if (!current) throw notFound(recipeId);
    if (current.revision !== expectedRevision) throw conflict(recipeId, current.revision);

    const next = applyRecipeChanges(current.recipe, changes);
    const problem = getRecipeSaveError(next);
    if (problem) throw new RecipeToolError("validation_error", problem);

    // The source link is stored beside the recipe as well as in it. Leave it alone unless asked.
    const sourceUrl =
      changes.source_url === undefined ? current.source_url : (next.sourceUrl ?? null);
    const saved = await this.store.update(recipeId, expectedRevision, next, sourceUrl);
    if (saved) return toRecipeOutput(saved, this.appUrl);

    // Someone else saved between the read above and this write.
    const latest = await this.store.get(recipeId);
    if (!latest) throw notFound(recipeId);
    throw conflict(recipeId, latest.revision);
  }
}

function notFound(recipeId: string): RecipeToolError {
  return new RecipeToolError(
    "not_found",
    `No recipe has the ID "${recipeId}". Use search_recipes to find the right ID.`
  );
}

function conflict(recipeId: string, currentRevision: number): RecipeToolError {
  return new RecipeToolError(
    "revision_conflict",
    "The recipe changed since it was last read, so nothing was saved. Call get_recipe to see the current version before editing again.",
    { recipe_id: recipeId, current_revision: currentRevision }
  );
}
