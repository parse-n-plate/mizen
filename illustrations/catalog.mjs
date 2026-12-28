import { accent, cut, foods, ingredients, standing, tools, vessels } from "./parts.mjs";
import { color } from "./palette.mjs";

/** Builds a dish: vessel, then food, then accents, all kept inside the rim. */
function dish({ vessel, tone, food, accents = [], tool }) {
  const { back, surface, opening } = vessels[vessel](tone && color[tone]);
  const [form, foodTone, height] = food ?? [];
  const contents = [
    ...(form ? foods[form](surface, foodTone && color[foodTone], height) : []),
    ...(tool ? standing(...tool) : []),
    ...accents.flatMap((item) => accent(surface, item)),
  ];
  return [...back, ...(opening && contents.length ? [cut(opening, contents)] : contents)];
}

/** Every approved illustration. `original` marks a rebuild of existing artwork. */
export const catalog = [
  // Rebuilds of the original artwork, used to check that the parts match it.
  {
    id: "tomato",
    name: "Tomato",
    group: "ingredient",
    original: "brand-icons/tomato.png",
    layers: ingredients.tomato(),
  },
  {
    id: "egg",
    name: "Egg",
    group: "ingredient",
    original: "brand-icons/egg.png",
    layers: ingredients.egg(),
  },
  {
    id: "plate",
    name: "Plate",
    group: "vessel",
    original: "brand-icons/plate.png",
    layers: dish({ vessel: "plate" }),
  },
  {
    id: "saucepan",
    name: "Saucepan",
    group: "vessel",
    original: "brand-icons/saucepan.png",
    layers: dish({ vessel: "saucepan" }),
  },
  {
    id: "skillet-eggs",
    name: "Skillet with eggs",
    group: "dish",
    original: "brand-icons/skillet-eggs.png",
    layers: dish({
      vessel: "skillet",
      food: [
        "liquid",
        "yolk",
        [
          [-0.3, -0.42, color.wood.shade],
          [0.22, -0.3, color.yolk.deep],
          [0.56, -0.12, color.wood.shade],
          [-0.76, 0.05, color.yolk.deep],
          [-0.56, 0.4, color.yolk.deep],
          [0.12, 0.4, color.wood.shade],
          [0.5, 0.55, color.yolk.deep],
        ],
      ],
    }),
  },
  {
    id: "wooden-spoon",
    name: "Wooden spoon",
    group: "tool",
    original: "brand-icons/wooden-spoon.png",
    layers: tools.woodenSpoon(),
  },
  {
    id: "whisk",
    name: "Whisk",
    group: "tool",
    original: "brand-icons/whisk.png",
    layers: tools.whisk(),
  },

  // Pilot dishes.
  {
    id: "tomato-soup",
    name: "Tomato soup",
    group: "dish",
    layers: dish({
      vessel: "bowl",
      tone: "sky",
      food: ["liquid", "red"],
      accents: [
        ["cream", -0.1, -0.1, 1.2],
        ["herb", 0.32, 0.25, 1, -20],
        ["herb", -0.5, 0.3, 0.9, 25],
      ],
    }),
  },
  {
    id: "ramen",
    name: "Ramen",
    group: "dish",
    layers: dish({
      vessel: "bowl",
      tone: "red",
      food: ["noodles", "yolk", 6],
      accents: [
        ["egg", 0.46, -0.45, 1.25],
        ["mushroom", -0.52, -0.55, 1.05, -12],
        ["scallion", -0.12, 0.15, 1.2],
        ["scallion", 0.12, 0.6, 1.2],
        ["scallion", -0.38, 0.55, 1.2],
      ],
    }),
  },
  {
    id: "rice-bowl",
    name: "Rice bowl",
    group: "dish",
    layers: dish({ vessel: "bowl", tone: "blue", food: ["rice", "cream", 20], accents: [] }),
  },
  {
    id: "chickpea-curry",
    name: "Chickpea curry",
    group: "dish",
    layers: dish({
      vessel: "bowl",
      tone: "green",
      food: ["liquid", "yolk"],
      accents: [
        ["chickpea", -0.6, -0.1, 1.2],
        ["chickpea", -0.28, 0.4, 1.2],
        ["chickpea", -0.15, -0.4, 1.2],
        ["chickpea", 0.28, -0.1, 1.2],
        ["chickpea", 0.62, 0.15, 1.2],
        ["herb", 0.18, 0.5, 1, 10],
        ["herb", 0.5, -0.5, 0.9, -30],
      ],
    }),
  },
  {
    id: "green-salad",
    name: "Green salad",
    group: "dish",
    layers: dish({
      vessel: "bowl",
      tone: "orange",
      food: ["salad"],
      accents: [
        ["tomato", -0.2, -0.25, 1],
        ["tomato", 0.55, -0.35, 0.9],
        ["onion", 0.15, 0.35, 1.1, 12],
      ],
    }),
  },
  {
    id: "spaghetti",
    name: "Spaghetti with tomato",
    group: "dish",
    layers: dish({
      vessel: "plate",
      food: ["noodles", "yolk", 22],
      accents: [
        ["tomato", -0.3, -0.7, 1.05],
        ["tomato", 0.32, -0.25, 1.1],
        ["herb", 0.1, -1.4, 1.2, -20],
        ["herb", -0.1, 0.3, 1.1, 20],
      ],
    }),
  },
  {
    id: "meatballs",
    name: "Meatballs in sauce",
    group: "dish",
    layers: dish({
      vessel: "skillet",
      food: ["liquid", "red"],
      accents: [
        ["meatball", -0.45, -0.35, 1.05],
        ["meatball", 0.3, -0.45, 1.05],
        ["meatball", -0.1, 0.35, 1.1],
        ["meatball", 0.62, 0.2, 1],
        ["herb", -0.05, -0.3, 0.9, -20],
      ],
    }),
  },
  {
    id: "fried-eggs",
    name: "Fried eggs",
    group: "dish",
    layers: dish({
      vessel: "skillet",
      accents: [
        ["friedEgg", -0.38, -0.36, 1.35, -8],
        ["friedEgg", 0.36, 0.3, 1.35, 14],
      ],
    }),
  },
  {
    id: "vegetable-stew",
    name: "Vegetable stew",
    group: "dish",
    layers: dish({
      vessel: "saucepan",
      food: ["liquid", "brown"],
      accents: [
        ["chunk", -0.55, -0.1, 0.8],
        ["chunk", 0.1, 0.25, 0.85, 40],
        ["chickpea", -0.2, -0.35, 1],
        ["chunk", 0.6, -0.1, 0.75, 15],
        ["herb", 0.32, -0.45, 0.75, -15],
      ],
    }),
  },
  {
    id: "pancake-batter",
    name: "Pancake batter",
    group: "dish",
    layers: dish({
      vessel: "bowl",
      tone: "blue",
      food: ["liquid", "butter"],
      tool: ["whisk", 119, 70, 0.54, 180],
    }),
  },

  // Pilot ingredients.
  { id: "red-onion", name: "Red onion", group: "ingredient", layers: ingredients.onion() },
  { id: "garlic", name: "Garlic", group: "ingredient", layers: ingredients.garlic() },
  { id: "mushroom", name: "Mushroom", group: "ingredient", layers: ingredients.mushroom() },
  { id: "carrot", name: "Carrot", group: "ingredient", layers: ingredients.carrot() },
  { id: "lemon", name: "Lemon", group: "ingredient", layers: ingredients.lemon() },
];
