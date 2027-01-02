// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RecipeProvider, useRecipe } from "@/context/RecipeContext";
import { LOCAL_RECIPES_KEY, readLocalRecipes } from "@/lib/local-recipes";
import { deleteSavedRecipe, updateSavedRecipe } from "@/lib/recipe-store";
import type { ParsedRecipe } from "@/lib/types";

const { toastError } = vi.hoisted(() => ({ toastError: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: toastError } }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;

async function renderContext() {
  const result = {} as { current: ReturnType<typeof useRecipe> };
  const Reader = () => {
    const value = useRecipe();
    useEffect(() => {
      result.current = value;
    });
    return null;
  };
  await act(async () =>
    root.render(
      <RecipeProvider>
        <Reader />
      </RecipeProvider>
    )
  );
  return result;
}

const recipe = (title: string, sourceUrl?: string) =>
  ({ title, sourceUrl, ingredients: [], instructions: [] }) as unknown as ParsedRecipe;
const library = () => readLocalRecipes(localStorage);
const saved = (title: string) => {
  const { id, slug, is_favorite } = library().find((item) => item.recipe.title === title)!;
  return { id, slug, isFavorite: is_favorite };
};

async function start(...recipes: ParsedRecipe[]) {
  const result = await renderContext();
  for (const item of recipes) {
    await act(async () => result.current.setRecipe(item));
    expect(result.current.savedMeta).not.toBeNull();
  }
  return result;
}

beforeEach(() => {
  localStorage.clear();
  toastError.mockClear();
  root = createRoot(document.createElement("div"));
});

afterEach(() => act(() => root.unmount()));

describe("RecipeProvider", () => {
  it("keeps each recent recipe tied to its own saved copy", async () => {
    const tacos = recipe("Tacos", "https://a.test/tacos");
    const soup = recipe("Soup", "https://a.test/soup");
    const result = await start(soup, tacos);

    // Opening Soup from the library, then going back to Tacos in the recipe switcher.
    await act(async () => result.current.setRecipe(soup, saved("Soup")));
    expect(result.current.savedMeta?.id).toBe(saved("Soup").id);
    await act(async () => result.current.setRecipe(tacos));
    expect(result.current.savedMeta?.id).toBe(saved("Tacos").id);
  });

  it("stays tied to the saved copy after a recipe without a link is renamed", async () => {
    const result = await start(recipe("Soup"));
    const { id } = saved("Soup");

    await act(async () => void (await updateSavedRecipe(id, recipe("Mum's soup"))));
    await act(async () => result.current.updateRecipe(recipe("Mum's soup")));
    expect(result.current.savedMeta?.id).toBe(id);
    expect(result.current.history[0].savedMeta?.id).toBe(id);
  });

  it("drops a recipe from recents once it is deleted from the library", async () => {
    const result = await start(recipe("Soup"), recipe("Tacos"));
    await act(async () => deleteSavedRecipe(saved("Soup").id));
    expect(result.current.history.map((entry) => entry.recipe.title)).toEqual(["Tacos"]);
  });

  it("says so when the browser won't store the recipe", async () => {
    const setItem = Storage.prototype.setItem;
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (
      this: Storage,
      key,
      value
    ) {
      if (key === LOCAL_RECIPES_KEY) throw new DOMException("full", "QuotaExceededError");
      setItem.call(this, key, value);
    });
    const result = await renderContext();
    await act(async () => result.current.setRecipe(recipe("Soup")));
    spy.mockRestore();
    expect(result.current.recipe?.title).toBe("Soup");
    expect(toastError).toHaveBeenCalledOnce();
  });
});
