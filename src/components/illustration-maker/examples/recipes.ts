import { useEffect, useState } from "react";
import { recipeIcon } from "@/lib/recipe-icon";
import { listSavedRecipes } from "@/lib/recipe-store";
import { SUNSET_EXAMPLE_RECIPES } from "@/lib/sunset-example-recipe";
import type { Ingredient, ParsedRecipe } from "@/lib/types";

/** A recipe to try an example with. */
export type Sample = { id: string; label: string; icon: string; recipe: ParsedRecipe };

const list = (...rows: [amount: string, units: string, ingredient: string][]): Ingredient[] =>
  rows.map(([amount, units, ingredient]) => ({ amount, units, ingredient }));

const [cookies, ragu] = SUNSET_EXAMPLE_RECIPES;

const RAMEN: ParsedRecipe = {
  title: "Weeknight Miso Ramen",
  summary: "A quick bowl with a rich miso broth, jammy eggs and plenty of scallions.",
  author: "Mizen",
  servings: 2,
  prepTimeMinutes: 15,
  cookTimeMinutes: 20,
  ingredients: [
    {
      groupName: "Broth",
      ingredients: list(
        ["4", "cups", "chicken stock"],
        ["3", "tablespoons", "white miso paste"],
        ["1", "tablespoon", "soy sauce"],
        ["1", "inch", "fresh ginger, sliced"],
        ["2", "cloves", "garlic, minced"]
      ),
    },
    {
      groupName: "Bowls",
      ingredients: list(
        ["200", "g", "ramen noodles"],
        ["2", "", "large eggs"],
        ["1", "cup", "shiitake mushrooms"],
        ["2", "", "scallions, thinly sliced"],
        ["2", "sheets", "nori"],
        ["1", "tablespoon", "toasted sesame seeds"]
      ),
    },
  ],
  instructions: [
    {
      title: "Simmer the broth",
      detail: "Bring the stock, ginger and garlic to a simmer and cook for 10 minutes.",
      ingredients: ["chicken stock", "fresh ginger", "garlic"],
    },
    {
      title: "Boil the eggs",
      detail: "Boil the eggs for 6 1/2 minutes, then cool them in ice water and peel.",
      ingredients: ["large eggs"],
    },
    {
      title: "Finish the bowls",
      detail:
        "Whisk the miso and soy sauce into the broth off the heat. Divide the noodles between two bowls, pour the broth over and add the toppings.",
      ingredients: ["white miso paste", "soy sauce", "ramen noodles", "nori"],
      tips: "Miso loses its flavor when it boils, so add it last.",
    },
  ],
};

const SALAD: ParsedRecipe = {
  title: "Greek Salad",
  servings: 4,
  prepTimeMinutes: 10,
  ingredients: [
    {
      groupName: "Salad",
      ingredients: list(
        ["1", "", "cucumber"],
        ["4", "", "ripe tomatoes"],
        ["1/2", "", "red onion"],
        ["1/2", "cup", "kalamata olives"],
        ["150", "g", "feta cheese"],
        ["3", "tablespoons", "extra virgin olive oil"]
      ),
    },
  ],
  instructions: [
    {
      title: "Toss and serve",
      detail: "Chop the vegetables, toss with the oil and olives, and lay the feta on top.",
      ingredients: ["cucumber", "ripe tomatoes", "red onion", "kalamata olives", "feta cheese"],
    },
  ],
};

/** Long names, large amounts and ingredients no icon is known for. */
const HARDEST: ParsedRecipe = {
  title: "Grandmother’s Slow-Braised Chickpea and Butternut Squash Curry with Crispy Shallots",
  summary:
    "A long title, long ingredient names and a few ingredients that have no icon, to see what gives way first.",
  author: "A Very Long Author Name, with Contributions from Several Others",
  servings: 12,
  prepTimeMinutes: 75,
  cookTimeMinutes: 260,
  ingredients: [
    {
      groupName: "For the very slow-cooked curry base",
      ingredients: list(
        ["2 1/2", "tablespoons", "neutral high-heat vegetable oil or melted ghee, plus extra"],
        ["1 3/4", "pounds", "butternut squash, peeled and cut into even three-quarter-inch cubes"],
        ["2", "cans", "chickpeas"],
        ["1", "can", "full-fat coconut milk"],
        ["1/8", "teaspoon", "asafoetida"],
        ["3", "", "shatkora"]
      ),
    },
    {
      groupName: "To serve",
      ingredients: list(
        ["", "", "crispy shallots"],
        ["1", "bunch", "cilantro"],
        ["6", "", "warm flatbreads"]
      ),
    },
  ],
  instructions: [
    {
      title: "Soften the squash and let it take on plenty of color before adding anything else",
      detail:
        "Cook the squash in the oil over medium-high heat, turning only when it has browned underneath, for about 15 minutes. Work in batches, since a crowded pan steams.",
      ingredients: ["neutral high-heat vegetable oil or melted ghee", "butternut squash"],
    },
    {
      title: "Simmer",
      detail: "Add everything else and simmer for 4 hours.",
      ingredients: ["chickpeas", "full-fat coconut milk", "asafoetida", "shatkora"],
    },
  ],
};

export const SAMPLES: Sample[] = [
  { id: "cookies", label: "Cookies", recipe: cookies },
  { id: "ragu", label: "Kimchi ragu", recipe: ragu },
  { id: "ramen", label: "Miso ramen", recipe: RAMEN },
  { id: "salad", label: "Greek salad", recipe: SALAD },
  { id: "hardest", label: "Long names", recipe: HARDEST },
].map((sample) => ({ ...sample, icon: recipeIcon(sample.recipe.title) }));

/** The samples, then whatever is saved in this browser or account. */
export function useSamples(): Sample[] {
  const [saved, setSaved] = useState<Sample[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    listSavedRecipes(controller.signal)
      .then((recipes) => {
        if (controller.signal.aborted) return;
        setSaved(
          recipes.map(({ id, recipe }) => ({
            id: `saved-${id}`,
            label: recipe.title,
            icon: recipeIcon(recipe.title),
            recipe,
          }))
        );
      })
      // Signed out, or offline. The samples are enough.
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return saved.length ? [...SAMPLES, ...saved] : SAMPLES;
}
