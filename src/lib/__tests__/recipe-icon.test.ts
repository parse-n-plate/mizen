import { expect, it } from "vitest";
import { recipeIcon } from "@/lib/recipe-icon";

it.each([
  ["Spicy Miso Ramen", "ramen"],
  ["Roasted Tomato Soup", "tomato-soup"],
  ["The Best Greek Salad", "greek-salad"],
  ["Banana Bread Cookies", "cookie"],
  ["Something Else Entirely", "plate"],
])("%s gets %s", (title, icon) => {
  expect(recipeIcon(title)).toBe(icon);
});
