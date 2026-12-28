import { place } from "./geometry.mjs";
import { cut, named, reshape } from "./layers.mjs";
import { fillings } from "./fillings.mjs";
import { color } from "./palette.mjs";
import { buildTool } from "./tool.mjs";
import { topping } from "./toppings.mjs";
import { buildVessel, vesselTemplates } from "./vessels.mjs";

/** The color a filling uses when a dish does not name one. */
export const foodTones = { liquid: "yolk", noodles: "yolk", rice: "cream", salad: "green" };

/** Where each tool stands when it is first added: head, x, y, size, turn. */
export const toolPlacements = Object.fromEntries(
  ["whisk", "spoon", "spatula", "fork"].map((head) => [head, [head, 119, 70, 0.54, 180]])
);

/** Puts a tool into a vessel, standing in the food. */
const standing = ([head, x, y, size, turn = 0]) =>
  reshape(buildTool({ head }), (shape) => place(shape, x, y, size, turn));

/**
 * Builds a dish: vessel, then food, tool and accents, all kept inside the rim.
 * `width`, `depth`, `handles`, `lid` and `fire` are read by the vessel, and
 * `edge` by the renderer.
 */
export function buildDish(dish) {
  const { food, accents = [], tool } = dish;
  const { surface, opening, closed, ...vessel } = buildVessel(dish);
  const [back, front] = [vessel.back, vessel.front].map((layers) => named("vessel", layers));
  if (closed) return [...back, ...front];
  const [form, foodTone, height] = food ?? [];
  const contents = [
    ...(form
      ? named("food", fillings[form](surface, color[foodTone ?? foodTones[form]], height))
      : []),
    ...(tool ? named("tool", standing(tool)) : []),
    ...accents.flatMap((item, i) => named(`accent ${i + 1} ${item[0]}`, topping(surface, item))),
  ];
  return [...back, ...(opening && contents.length ? [cut(opening, contents)] : contents), ...front];
}

/** Composition rules a dish breaks, in words. Empty when it follows them all. */
export function reviewDish({ vessel, tone, food, accents = [], lid }) {
  const [form, foodTone] = food ?? [];
  const notes = [];
  if ((lid ?? vesselTemplates[vessel].lid) && (form || accents.length)) {
    notes.push("The lid hides the food. Turn it off to show what is inside.");
  }
  if (form && (tone ?? vesselTemplates[vessel].tone) === (foodTone ?? foodTones[form])) {
    notes.push("The food and the vessel are the same color, so they blend together.");
  }
  if (vessel === "saucepan" && (form === "noodles" || form === "rice")) {
    notes.push("The saucepan is too narrow for noodles or rice.");
  }
  if (form === "salad" && (vessel === "saucepan" || vessel === "skillet")) {
    notes.push("Salad belongs in a bowl or on a plate.");
  }
  if (form === "liquid" && (vessel === "plate" || vessel === "steamer")) {
    notes.push("Liquids need a bowl or a pan.");
  }
  if (accents.length > 7) notes.push("More than seven toppings turns to noise at 24px.");
  // A shallow bowl shows more of the food, so it can hold more variety.
  const [most, word] = vessel === "shallowBowl" ? [5, "five"] : [3, "three"];
  if (new Set(accents.map(([name]) => name)).size > most) {
    notes.push(`Use ${word} kinds of topping at most.`);
  }
  return notes;
}
