import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DISH_PICTURES } from "@/lib/dish-pictures";
import { RECIPE_DETAILS, toParsedRecipe } from "@/lib/example-recipe-details";
import { EXAMPLE_RECIPES, formatMinutes } from "@/lib/example-recipes";

describe("example recipes", () => {
  it("gives each recipe its own title and artwork that exists", () => {
    expect(new Set(EXAMPLE_RECIPES.map(({ title }) => title)).size).toBe(EXAMPLE_RECIPES.length);
    for (const { food } of EXAMPLE_RECIPES) {
      expect(existsSync(join(process.cwd(), `public/assets/food/${food}.svg`))).toBe(true);
    }
  });

  it("has every picture the card row uses", () => {
    for (const { dish, ingredient, tool } of Object.values(DISH_PICTURES)) {
      for (const src of [dish, ingredient, tool]) {
        expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
      }
    }
  });

  it("opens as a whole recipe, with every ingredient split into amount and unit", () => {
    for (const recipe of EXAMPLE_RECIPES) {
      const { rest, steps } = RECIPE_DETAILS[recipe.food];
      const parsed = toParsedRecipe(recipe);
      const { ingredients } = parsed.ingredients[0];
      expect(ingredients).toHaveLength(recipe.ingredients.length + rest.length);
      for (const { amount } of ingredients) expect(amount).toMatch(/^[\d\s/]+$/);
      expect(parsed.instructions).toHaveLength(steps.length);
      expect(parsed.prepTimeMinutes! + parsed.cookTimeMinutes!).toBe(recipe.minutes);
      expect(parsed.cookTimeMinutes!).toBeGreaterThan(0);
    }
    const [potatoes, tortillas] = toParsedRecipe(EXAMPLE_RECIPES[0]).ingredients[0].ingredients;
    expect(potatoes).toMatchObject({ amount: "1 1/2", units: "lb" });
    expect(tortillas).toMatchObject({ amount: "12", units: "" });
  });

  it("writes times the way a cook reads them", () => {
    expect([20, 60, 75].map(formatMinutes)).toEqual(["20 min", "1 hr", "1 hr 15 min"]);
  });
});
