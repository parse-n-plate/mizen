import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { EXAMPLE_RECIPES, formatMinutes } from "@/lib/example-recipes";

describe("example recipes", () => {
  it("gives each recipe its own title and artwork that exists", () => {
    expect(new Set(EXAMPLE_RECIPES.map(({ title }) => title)).size).toBe(EXAMPLE_RECIPES.length);
    for (const { food } of EXAMPLE_RECIPES) {
      expect(existsSync(join(process.cwd(), `public/assets/food/${food}.svg`))).toBe(true);
    }
  });

  it("writes times the way a cook reads them", () => {
    expect([20, 60, 75].map(formatMinutes)).toEqual(["20 min", "1 hr", "1 hr 15 min"]);
  });
});
