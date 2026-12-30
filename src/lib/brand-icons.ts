/**
 * Mizen's illustrated brand icons. These are the same assets the product uses
 * (landing hero, recipe tabs, splash screen), gathered in one place so brand
 * surfaces such as the homepage note's stickers pull from a single list.
 *
 * All but the Mizen fish are exported from the shared parts in illustrations/.
 * See docs/illustrations.md. The splash screen still uses its own artwork.
 */

export type BrandIconId =
  | "book"
  | "pot"
  | "knife"
  | "pan"
  | "fish"
  | "cutting-board"
  | "egg-timer"
  | "egg"
  | "measuring-cup"
  | "plate"
  | "rolling-pin"
  | "ruler"
  | "saucepan"
  | "skillet-eggs"
  | "tomato"
  | "whisk"
  | "wooden-spoon";

export type BrandIcon = {
  id: BrandIconId;
  name: string;
  src: string;
  /** Width ÷ height of the artwork, so it can be sized by height. */
  aspect: number;
  /** Where the asset already appears in the product. */
  usage: string;
};

export const BRAND_ICONS: readonly BrandIcon[] = [
  {
    id: "book",
    name: "Recipe book",
    src: "/assets/illustrations/recipe-book.svg",
    aspect: 124 / 88,
    usage: "Landing page headline",
  },
  {
    id: "pot",
    name: "Pot",
    src: "/assets/illustrations/pot-on-the-fire.svg",
    aspect: 126 / 102,
    usage: "Landing page headline",
  },
  {
    id: "knife",
    name: "Prep knife",
    src: "/assets/illustrations/knife.svg",
    aspect: 1,
    usage: "Prep tab",
  },
  {
    id: "pan",
    name: "Cook pan",
    src: "/assets/illustrations/frying-pan.svg",
    aspect: 1,
    usage: "Cook tab",
  },
  {
    id: "fish",
    name: "Mizen fish",
    src: "/assets/icons/Fish%20Logo.svg",
    aspect: 387 / 338,
    usage: "App icon mark",
  },
  {
    id: "cutting-board",
    name: "Cutting board",
    src: "/assets/illustrations/cutting-board.svg",
    aspect: 122 / 125,
    usage: "Kitchen set",
  },
  {
    id: "egg-timer",
    name: "Egg timer",
    src: "/assets/illustrations/egg-timer.svg",
    aspect: 98 / 124,
    usage: "Kitchen set",
  },
  {
    id: "egg",
    name: "Egg",
    src: "/assets/illustrations/egg.svg",
    aspect: 102 / 124,
    usage: "Kitchen set",
  },
  {
    id: "measuring-cup",
    name: "Measuring cup",
    src: "/assets/illustrations/measuring-cup.svg",
    aspect: 124 / 97,
    usage: "Kitchen set",
  },
  {
    id: "plate",
    name: "Plate",
    src: "/assets/illustrations/plate.svg",
    aspect: 122 / 70,
    usage: "Kitchen set",
  },
  {
    id: "rolling-pin",
    name: "Rolling pin",
    src: "/assets/illustrations/rolling-pin.svg",
    aspect: 124 / 114,
    usage: "Kitchen set",
  },
  {
    id: "ruler",
    name: "Ruler",
    src: "/assets/illustrations/ruler.svg",
    aspect: 90 / 126,
    usage: "Kitchen set",
  },
  {
    id: "saucepan",
    name: "Saucepan",
    src: "/assets/illustrations/saucepan.svg",
    aspect: 125 / 96,
    usage: "Kitchen set",
  },
  {
    id: "skillet-eggs",
    name: "Skillet with eggs",
    src: "/assets/illustrations/fried-eggs.svg",
    aspect: 126 / 122,
    usage: "Kitchen set",
  },
  {
    id: "tomato",
    name: "Tomato",
    src: "/assets/illustrations/tomato.svg",
    aspect: 118 / 125,
    usage: "Kitchen set",
  },
  {
    id: "whisk",
    name: "Whisk",
    src: "/assets/illustrations/whisk.svg",
    aspect: 110 / 124,
    usage: "Kitchen set",
  },
  {
    id: "wooden-spoon",
    name: "Wooden spoon",
    src: "/assets/illustrations/wooden-spoon.svg",
    aspect: 118 / 124,
    usage: "Kitchen set",
  },
];

export const BRAND_ICONS_BY_ID = Object.fromEntries(
  BRAND_ICONS.map((icon) => [icon.id, icon])
) as Record<BrandIconId, BrandIcon>;
