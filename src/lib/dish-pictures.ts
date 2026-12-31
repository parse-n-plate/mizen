import type { Dish } from "@/lib/example-recipes";

/** Exported from the illustration maker, so edit them there. */
const icon = (id: string) => `/assets/illustrations/${id}.svg`;

type DishPicture = {
  /** Behind the picture. */
  ground: string;
  /** The finished dish. */
  dish: string;
  /** One thing that goes in, and one tool. */
  ingredient: string;
  tool: string;
};

/** The artwork for each example recipe on the card row. */
export const DISH_PICTURES: Record<Dish, DishPicture> = {
  taco: { ground: "#ff9d7d", dish: icon("taco"), ingredient: icon("lime"), tool: icon("knife") },
  soup: {
    ground: "#8fd3f4",
    dish: icon("potato-soup"),
    ingredient: icon("carrot"),
    tool: icon("wooden-spoon"),
  },
  loaf: { ground: "#ffcf45", dish: icon("bread"), ingredient: icon("banana"), tool: icon("whisk") },
  curry: {
    ground: "#f9a9c3",
    dish: icon("chickpea-curry"),
    ingredient: icon("garlic"),
    tool: icon("measuring-cup"),
  },
  salmon: {
    ground: "#74cdbd",
    dish: icon("salmon-fillet"),
    ingredient: icon("lemon"),
    tool: icon("egg-timer"),
  },
  pie: {
    ground: "#c6b5f5",
    // Made with the illustration maker's parts, but not in its catalog yet.
    dish: "/assets/dishes/chicken-pot-pie.svg",
    ingredient: icon("egg"),
    tool: icon("rolling-pin"),
  },
  stew: {
    ground: "#7fcb8f",
    dish: icon("vegetable-stew"),
    ingredient: icon("tomato"),
    tool: icon("wooden-spoon"),
  },
  pasta: {
    ground: "#5fb6fb",
    dish: icon("pasta-marinara"),
    ingredient: icon("basil"),
    tool: icon("frying-pan"),
  },
};
