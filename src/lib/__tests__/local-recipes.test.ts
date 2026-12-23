import { describe, expect, it, beforeEach } from "vitest";
import {
  LOCAL_RECIPES_KEY,
  deleteLocalRecipe,
  readLocalRecipes,
  updateLocalRecipe,
  upsertLocalRecipe,
} from "@/lib/local-recipes";
import type { ParsedRecipe } from "@/lib/types";

class MemoryStorage {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

const recipe = (title: string, sourceUrl?: string): ParsedRecipe =>
  ({
    title,
    sourceUrl,
    ingredients: [
      { groupName: "Main", ingredients: [{ amount: "1", units: "cup", ingredient: "flour" }] },
    ],
    instructions: [{ title: "Mix", detail: "Mix it." }],
  }) as unknown as ParsedRecipe;

let storage: MemoryStorage;
beforeEach(() => {
  storage = new MemoryStorage();
});

describe("local recipes", () => {
  it("saves a recipe with an id and slug, newest first", () => {
    upsertLocalRecipe(storage, recipe("Banana Bread"), new Date("2026-01-01T00:00:00Z"));
    const second = upsertLocalRecipe(
      storage,
      recipe("Kimchi Ragu"),
      new Date("2026-01-02T00:00:00Z")
    );

    expect(second.slug).toMatch(/^kimchi-ragu-[a-z0-9]{8}$/);
    expect(second.is_favorite).toBe(false);
    expect(readLocalRecipes(storage).map((r) => r.recipe.title)).toEqual([
      "Kimchi Ragu",
      "Banana Bread",
    ]);
  });

  it("updates the existing entry when the same source link is saved again", () => {
    const first = upsertLocalRecipe(storage, recipe("Old title", "https://example.com/a"));
    const again = upsertLocalRecipe(storage, recipe("New title", "https://example.com/a"));

    expect(again.id).toBe(first.id);
    expect(readLocalRecipes(storage)).toHaveLength(1);
    expect(readLocalRecipes(storage)[0].recipe.title).toBe("New title");
  });

  it("matches recipes without a link by title", () => {
    const first = upsertLocalRecipe(storage, recipe("Soup"));
    expect(upsertLocalRecipe(storage, recipe(" soup ")).id).toBe(first.id);
  });

  it("toggles favorites and edits recipes", () => {
    const saved = upsertLocalRecipe(storage, recipe("Soup"));
    expect(updateLocalRecipe(storage, saved.id, { isFavorite: true })?.is_favorite).toBe(true);
    expect(
      updateLocalRecipe(storage, saved.id, { recipe: recipe("Better soup") })?.recipe.title
    ).toBe("Better soup");
    expect(readLocalRecipes(storage)[0].is_favorite).toBe(true);
    expect(updateLocalRecipe(storage, "missing", { isFavorite: true })).toBeNull();
  });

  it("deletes recipes", () => {
    const saved = upsertLocalRecipe(storage, recipe("Soup"));
    expect(deleteLocalRecipe(storage, saved.id)).toBe(true);
    expect(readLocalRecipes(storage)).toEqual([]);
    expect(deleteLocalRecipe(storage, saved.id)).toBe(false);
  });

  it("ignores corrupt or malformed storage", () => {
    storage.setItem(LOCAL_RECIPES_KEY, "{not json");
    expect(readLocalRecipes(storage)).toEqual([]);
    storage.setItem(LOCAL_RECIPES_KEY, JSON.stringify([{ id: 1 }, null, "x"]));
    expect(readLocalRecipes(storage)).toEqual([]);
  });
});
