"use client";

import { accountsEnabled } from "@/lib/accounts";
import {
  deleteLocalRecipe,
  readLocalRecipes,
  updateLocalRecipe,
  upsertLocalRecipe,
} from "@/lib/local-recipes";
import type { ParsedRecipe, SavedRecipe } from "@/lib/types";

/**
 * One place for saved-recipe reads and writes. Without accounts, recipes live in
 * this browser's localStorage; with accounts, they go through /api/recipes.
 */

export const RECIPES_CHANGED_EVENT = "mizen:recipes-changed";

function notifyChanged() {
  window.dispatchEvent(new Event(RECIPES_CHANGED_EVENT));
}

async function expectJson<T>(response: Response, message: string): Promise<T> {
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(data?.error || message);
  }
  return (await response.json()) as T;
}

export async function listSavedRecipes(signal?: AbortSignal): Promise<SavedRecipe[]> {
  if (!accountsEnabled) return readLocalRecipes(localStorage);
  const response = await fetch("/api/recipes", { cache: "no-store", signal });
  const data = await expectJson<SavedRecipe[]>(response, "Unable to load recipes");
  if (!Array.isArray(data)) throw new Error("Invalid recipe list");
  return data;
}

export async function getSavedRecipeBySlug(slug: string): Promise<SavedRecipe | null> {
  if (!accountsEnabled) {
    return readLocalRecipes(localStorage).find((item) => item.slug === slug) ?? null;
  }
  const response = await fetch(`/api/recipes?slug=${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  if (!response.ok) return null;
  return (await response.json()) as SavedRecipe | null;
}

export async function saveRecipe(recipe: ParsedRecipe): Promise<SavedRecipe> {
  if (!accountsEnabled) {
    const saved = upsertLocalRecipe(localStorage, recipe);
    notifyChanged();
    return saved;
  }
  const response = await fetch("/api/recipes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipe }),
  });
  return expectJson<SavedRecipe>(response, "Failed to save recipe");
}

async function patchRecipe(
  id: string,
  changes: { recipe?: ParsedRecipe; isFavorite?: boolean },
  message: string
): Promise<SavedRecipe> {
  if (!accountsEnabled) {
    const updated = updateLocalRecipe(localStorage, id, changes);
    if (!updated) throw new Error(message);
    notifyChanged();
    return updated;
  }
  const response = await fetch(`/api/recipes/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(changes),
  });
  return expectJson<SavedRecipe>(response, message);
}

export function updateSavedRecipe(id: string, recipe: ParsedRecipe): Promise<SavedRecipe> {
  return patchRecipe(id, { recipe }, "Failed to save changes. Please try again.");
}

export function setRecipeFavorite(id: string, isFavorite: boolean): Promise<SavedRecipe> {
  return patchRecipe(id, { isFavorite }, "Failed to update favorite");
}

/** `keepalive` lets the request finish after the page has closed. */
export async function deleteSavedRecipe(
  id: string,
  { keepalive = false }: { keepalive?: boolean } = {}
): Promise<void> {
  if (!accountsEnabled) {
    deleteLocalRecipe(localStorage, id);
    notifyChanged();
    return;
  }
  const response = await fetch(`/api/recipes/${id}`, { method: "DELETE", keepalive });
  if (!response.ok) throw new Error("Failed to delete recipe");
}
