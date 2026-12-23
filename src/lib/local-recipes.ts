import type { ParsedRecipe, SavedRecipe } from "@/lib/types";
import { slugifyRecipeTitle } from "@/lib/recipes/save";

/** Browser storage key for recipes saved without an account. */
export const LOCAL_RECIPES_KEY = "mizen:recipes-v1";

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function isSavedRecipe(value: unknown): value is SavedRecipe {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<SavedRecipe>;
  return (
    typeof item.id === "string" &&
    typeof item.slug === "string" &&
    !!item.recipe &&
    typeof item.recipe === "object" &&
    typeof item.recipe.title === "string"
  );
}

export function readLocalRecipes(storage: StorageLike): SavedRecipe[] {
  try {
    const raw = storage.getItem(LOCAL_RECIPES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isSavedRecipe).map((item) => ({
      ...item,
      source_url: item.source_url ?? null,
      is_favorite: item.is_favorite === true,
    }));
  } catch {
    return [];
  }
}

function writeLocalRecipes(storage: StorageLike, recipes: SavedRecipe[]) {
  // Newest first, matching the order the server returns.
  const sorted = [...recipes].sort((a, b) => b.created_at.localeCompare(a.created_at));
  storage.setItem(LOCAL_RECIPES_KEY, JSON.stringify(sorted));
}

function sameRecipe(saved: SavedRecipe, recipe: ParsedRecipe): boolean {
  const sourceUrl = recipe.sourceUrl?.trim();
  if (sourceUrl) return (saved.source_url ?? saved.recipe.sourceUrl)?.trim() === sourceUrl;
  return (
    !saved.source_url &&
    saved.recipe.title.trim().toLowerCase() === recipe.title.trim().toLowerCase()
  );
}

function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function upsertLocalRecipe(
  storage: StorageLike,
  recipe: ParsedRecipe,
  now = new Date()
): SavedRecipe {
  const recipes = readLocalRecipes(storage);
  const timestamp = now.toISOString();
  const existing = recipes.find((item) => sameRecipe(item, recipe));

  if (existing) {
    const updated: SavedRecipe = {
      ...existing,
      recipe,
      source_url: recipe.sourceUrl || null,
      updated_at: timestamp,
    };
    writeLocalRecipes(
      storage,
      recipes.map((item) => (item.id === existing.id ? updated : item))
    );
    return updated;
  }

  const id = newId();
  const saved: SavedRecipe = {
    id,
    slug: `${slugifyRecipeTitle(recipe.title) || "recipe"}-${id.replace(/-/g, "").slice(0, 8)}`,
    recipe,
    source_url: recipe.sourceUrl || null,
    created_at: timestamp,
    updated_at: timestamp,
    is_favorite: false,
  };
  writeLocalRecipes(storage, [saved, ...recipes]);
  return saved;
}

export function updateLocalRecipe(
  storage: StorageLike,
  id: string,
  changes: { recipe?: ParsedRecipe; isFavorite?: boolean },
  now = new Date()
): SavedRecipe | null {
  const recipes = readLocalRecipes(storage);
  const existing = recipes.find((item) => item.id === id);
  if (!existing) return null;
  const updated: SavedRecipe = {
    ...existing,
    ...(changes.recipe ? { recipe: changes.recipe } : {}),
    ...(typeof changes.isFavorite === "boolean" ? { is_favorite: changes.isFavorite } : {}),
    updated_at: now.toISOString(),
  };
  writeLocalRecipes(
    storage,
    recipes.map((item) => (item.id === id ? updated : item))
  );
  return updated;
}

export function deleteLocalRecipe(storage: StorageLike, id: string): boolean {
  const recipes = readLocalRecipes(storage);
  const next = recipes.filter((item) => item.id !== id);
  if (next.length === recipes.length) return false;
  writeLocalRecipes(storage, next);
  return true;
}
