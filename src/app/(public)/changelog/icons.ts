import { BRAND_ICONS_BY_ID, type BrandIcon, type BrandIconId } from "@/lib/brand-icons";

const CHANGELOG_ICONS: BrandIconId[] = [
  "book",
  "egg",
  "skillet-eggs",
  "taco",
  "spatula",
  "bread",
  "pot",
  "ramen",
  "dumplings",
  "measuring-cup",
  "knife",
  "egg-timer",
  "rolling-pin",
  "pie",
  "cookie",
  "cutting-board",
  "tomato",
  "pan",
  "salt-shaker",
  "wooden-spoon",
  "whisk",
  "greek-salad",
  "sushi",
  "pasta",
];

/** Shuffled drawings, one per entry. They only repeat once every drawing has been used. */
export function pickIcons(count: number): BrandIcon[] {
  const icons = [...CHANGELOG_ICONS];
  for (let i = icons.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [icons[i], icons[j]] = [icons[j], icons[i]];
  }
  return Array.from({ length: count }, (_, i) => BRAND_ICONS_BY_ID[icons[i % icons.length]]);
}
