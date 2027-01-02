import type { Dish } from "@/lib/example-recipes";

/** Exported from the illustration maker, so edit them there. */
export const illustration = (id: string) => `/assets/illustrations/${id}.svg`;

type DishPicture = {
  /** Behind the picture. */
  ground: string;
  /** The finished dish. */
  dish: string;
  /** One thing that goes in, and one tool. */
  ingredient: string;
  tool: string;
};

/** The artwork for each example recipe. */
export const DISH_PICTURES: Record<Dish, DishPicture> = {
  taco: {
    ground: "#ff9d7d",
    dish: illustration("taco"),
    ingredient: illustration("lime"),
    tool: illustration("knife"),
  },
  soup: {
    ground: "#8fd3f4",
    dish: illustration("potato-soup"),
    ingredient: illustration("carrot"),
    tool: illustration("wooden-spoon"),
  },
  loaf: {
    ground: "#ffcf45",
    dish: illustration("bread"),
    ingredient: illustration("banana"),
    tool: illustration("whisk"),
  },
  curry: {
    ground: "#f9a9c3",
    dish: illustration("chickpea-curry"),
    ingredient: illustration("garlic"),
    tool: illustration("measuring-cup"),
  },
  salmon: {
    ground: "#74cdbd",
    dish: illustration("salmon-fillet"),
    ingredient: illustration("lemon"),
    tool: illustration("egg-timer"),
  },
  pie: {
    ground: "#c6b5f5",
    // Made with the illustration maker's parts, but not in its catalog yet.
    dish: "/assets/dishes/chicken-pot-pie.svg",
    ingredient: illustration("egg"),
    tool: illustration("rolling-pin"),
  },
  stew: {
    ground: "#7fcb8f",
    dish: illustration("vegetable-stew"),
    ingredient: illustration("tomato"),
    tool: illustration("wooden-spoon"),
  },
  pasta: {
    ground: "#5fb6fb",
    dish: illustration("pasta-marinara"),
    ingredient: illustration("basil"),
    tool: illustration("frying-pan"),
  },
};
