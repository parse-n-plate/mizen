/**
 * Mizen's illustrated brand icons. These are the same assets the product uses
 * (landing hero, recipe tabs, splash screen), gathered in one place so brand
 * surfaces such as the homepage note's stickers pull from a single list.
 *
 * The kitchen set in /assets/brand-icons/ is the illustration maker's drawings, cropped to the
 * artwork so they can be sized by height. The app itself still uses the older versions.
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
  | "wooden-spoon"
  | "spatula"
  | "salt-shaker"
  | "pasta"
  | "ramen"
  | "dumplings"
  | "taco"
  | "pie"
  | "bread"
  | "greek-salad"
  | "sushi"
  | "cookie"
  | "negi-studio"
  | "pop-up-ad";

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
    src: "/assets/brand-icons/book.svg",
    aspect: 122.6 / 86.3,
    usage: "Landing page headline",
  },
  {
    id: "pot",
    name: "Pot",
    src: "/assets/brand-icons/pot.svg",
    aspect: 123 / 101.4,
    usage: "Landing page headline",
  },
  {
    id: "knife",
    name: "Prep knife",
    src: "/assets/brand-icons/knife.svg",
    aspect: 1,
    usage: "Prep tab",
  },
  {
    id: "pan",
    name: "Cook pan",
    src: "/assets/brand-icons/pan.svg",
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
    src: "/assets/brand-icons/cutting-board.svg",
    aspect: 119.1 / 121.8,
    usage: "Splash screen set",
  },
  {
    id: "egg-timer",
    name: "Egg timer",
    src: "/assets/brand-icons/egg-timer.svg",
    aspect: 96.3 / 122.3,
    usage: "Splash screen set",
  },
  {
    id: "egg",
    name: "Egg",
    src: "/assets/brand-icons/egg.svg",
    aspect: 100.8 / 123.4,
    usage: "Splash screen set",
  },
  {
    id: "measuring-cup",
    name: "Measuring cup",
    src: "/assets/brand-icons/measuring-cup.svg",
    aspect: 121.8 / 95.4,
    usage: "Splash screen set",
  },
  {
    id: "plate",
    name: "Plate",
    src: "/assets/brand-icons/plate.svg",
    aspect: 120.1 / 68.3,
    usage: "Splash screen set",
  },
  {
    id: "rolling-pin",
    name: "Rolling pin",
    src: "/assets/brand-icons/rolling-pin.svg",
    aspect: 122.5 / 111.6,
    usage: "Splash screen set",
  },
  {
    id: "ruler",
    name: "Ruler",
    src: "/assets/brand-icons/ruler.svg",
    aspect: 87.4 / 124.6,
    usage: "Splash screen set",
  },
  {
    id: "saucepan",
    name: "Saucepan",
    src: "/assets/brand-icons/saucepan.svg",
    aspect: 122.4 / 94.6,
    usage: "Splash screen set",
  },
  {
    id: "skillet-eggs",
    name: "Skillet with eggs",
    src: "/assets/brand-icons/skillet-eggs.svg",
    aspect: 123.4 / 121,
    usage: "Splash screen set",
  },
  {
    id: "tomato",
    name: "Tomato",
    src: "/assets/brand-icons/tomato.svg",
    aspect: 116.9 / 123.4,
    usage: "Splash screen set",
  },
  {
    id: "whisk",
    name: "Whisk",
    src: "/assets/brand-icons/whisk.svg",
    aspect: 107.4 / 123.3,
    usage: "Splash screen set",
  },
  {
    id: "wooden-spoon",
    name: "Wooden spoon",
    src: "/assets/brand-icons/wooden-spoon.svg",
    aspect: 117.1 / 123.1,
    usage: "Splash screen set",
  },
  {
    id: "spatula",
    name: "Spatula",
    src: "/assets/brand-icons/spatula.svg",
    aspect: 116 / 122.3,
    usage: "Homepage headings",
  },
  {
    id: "salt-shaker",
    name: "Salt shaker",
    src: "/assets/brand-icons/salt-shaker.svg",
    aspect: 95.4 / 121.4,
    usage: "Homepage headings",
  },
  {
    id: "pasta",
    name: "Pasta",
    src: "/assets/brand-icons/pasta.svg",
    aspect: 120.1 / 89.5,
    usage: "Homepage headings",
  },
  {
    id: "ramen",
    name: "Ramen",
    src: "/assets/brand-icons/ramen.svg",
    aspect: 110.9 / 90.5,
    usage: "Homepage headings",
  },
  {
    id: "dumplings",
    name: "Dumplings",
    src: "/assets/brand-icons/dumplings.svg",
    aspect: 123.1 / 96,
    usage: "Homepage headings",
  },
  {
    id: "taco",
    name: "Taco",
    src: "/assets/brand-icons/taco.svg",
    aspect: 120.9 / 101.3,
    usage: "Homepage headings",
  },
  {
    id: "pie",
    name: "Pot pie",
    src: "/assets/brand-icons/pie.svg",
    aspect: 122.8 / 93,
    usage: "Homepage headings",
  },
  {
    id: "bread",
    name: "Banana bread",
    src: "/assets/brand-icons/bread.svg",
    aspect: 122.1 / 93.9,
    usage: "Homepage headings",
  },
  {
    id: "greek-salad",
    name: "Greek salad",
    src: "/assets/brand-icons/greek-salad.svg",
    aspect: 122.8 / 95.5,
    usage: "Homepage headings",
  },
  {
    id: "sushi",
    name: "Salmon nigiri",
    src: "/assets/brand-icons/sushi.svg",
    aspect: 121.5 / 88.8,
    usage: "Homepage headings",
  },
  {
    id: "cookie",
    name: "Cookie",
    src: "/assets/brand-icons/cookie.svg",
    aspect: 122 / 94.4,
    usage: "Homepage headings",
  },
  {
    id: "negi-studio",
    name: "Negi Studio",
    src: "/assets/icons/negi-character.svg",
    aspect: 78 / 157,
    usage: "About note",
  },
  {
    id: "pop-up-ad",
    name: "Pop-up ad",
    src: "/assets/icons/pop-up-ad.svg",
    aspect: 248 / 204,
    usage: "About note",
  },
];

export const BRAND_ICONS_BY_ID = Object.fromEntries(
  BRAND_ICONS.map((icon) => [icon.id, icon])
) as Record<BrandIconId, BrandIcon>;
