import { buildDish } from "./dish.mjs";
import { buildIngredient } from "./ingredient.mjs";
import { buildTool } from "./tool.mjs";

/** Turns a catalog entry into layers, using whichever builder it describes. */
export function illustrate(entry) {
  const { dish, tool, ingredient, layers } = entry;
  const edge = (dish ?? tool ?? ingredient)?.edge;
  if (dish) return { ...entry, edge, layers: buildDish(dish) };
  if (tool) return { ...entry, edge, layers: buildTool(tool) };
  if (ingredient) return { ...entry, edge, layers: buildIngredient(ingredient) };
  return { ...entry, layers };
}
