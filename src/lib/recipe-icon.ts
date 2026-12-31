import { STARTERS } from "@/lib/illustration-maker";
import { findIngredientIcon } from "@/lib/ingredient-icon";

const words = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z ]+/g, " ")
    .split(" ")
    .filter((word) => word.length > 2)
    .map((word) => word.replace(/s$/, ""));

const DISHES = STARTERS.filter(({ group }) => group === "dish").map(({ from, name }) => ({
  id: from,
  words: words(name),
}));

/** The closest icon for a whole recipe: a dish with that name, or its main ingredient. */
export function recipeIcon(title: string): string {
  const said = new Set(words(title));
  const dish = DISHES.find((one) => one.words.length && one.words.every((word) => said.has(word)));
  return dish?.id ?? findIngredientIcon(title) ?? "plate";
}
