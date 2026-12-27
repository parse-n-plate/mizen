import type { BrandIconId } from "@/lib/brand-icons";

/** Easter egg: ads for the sticker in the About note. One for each spot on a wide screen, so none repeat. */
const ADS: { text: string; icon: BrandIconId; color: string }[] = [
  { text: "Wait! Don\u2019t go!", icon: "egg", color: "#ffc42e" },
  { text: "Hot pans near you", icon: "pan", color: "#ffb3d1" },
  { text: "You won a whisk!", icon: "whisk", color: "#a5e3ff" },
  { text: "My life story, part 9", icon: "book", color: "#c5ec8e" },
  { text: "Chefs hate this trick", icon: "knife", color: "#ffc42e" },
  { text: "Free tomato inside", icon: "tomato", color: "#a5e3ff" },
  { text: "Join 47 newsletters", icon: "pot", color: "#ffb3d1" },
  { text: "This fish is on sale", icon: "fish", color: "#c5ec8e" },
  { text: "Accept all cookies?", icon: "rolling-pin", color: "#ffb3d1" },
  { text: "Only 3 forks left!", icon: "plate", color: "#ffc42e" },
  { text: "Recipe in 9,000 words", icon: "ruler", color: "#a5e3ff" },
  { text: "Spin to win a spoon", icon: "wooden-spoon", color: "#c5ec8e" },
];

export const AD_ICONS = ADS.map((ad) => ad.icon);

/** Gap between one ad popping up and the next, in seconds. */
export const AD_STAGGER = 0.06;
/** How long the ads stay after the click, in milliseconds. */
export const ADS_VISIBLE_MS = 2400;

export type PlacedAd = (typeof ADS)[number] & {
  left: number;
  top: number;
  width: number;
  rotate: number;
};

/** Tallest an ad gets, with its text on two lines. Keeps them all on screen. */
const adHeight = (width: number) => width * 0.85;
const between = (min: number, max: number, random: () => number) => min + (max - min) * random();

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Scatters ads over the screen, one per cell of a loose grid so they cover it evenly.
 * On very tall windows they stay within a screen's height of the click.
 */
export function placeAds(
  viewport: { width: number; height: number },
  clickY: number,
  random: () => number = Math.random
): PlacedAd[] {
  const small = viewport.width < 640;
  const [columns, rows] = small ? [2, 4] : [4, 3];
  const height = Math.min(viewport.height, 900);
  const startY = Math.min(Math.max(clickY - height / 2, 0), viewport.height - height);
  const edge = 8;

  const texts = shuffle(ADS, random);
  const cells = shuffle(
    Array.from({ length: columns * rows }, (_, i) => i),
    random
  );
  return cells.map((cell, i) => {
    const width = small ? between(148, 172, random) : between(180, 236, random);
    const maxLeft = viewport.width - width - edge;
    const maxTop = height - adHeight(width) - edge;
    const column = cell % columns;
    const row = Math.floor(cell / columns);
    // Anywhere in the middle of its cell, so they look scattered and still spread out.
    const spot = (index: number, count: number, max: number) =>
      edge + ((index + between(0.1, 0.9, random)) / count) * (max - edge);
    return {
      ...texts[i],
      width,
      left: spot(column, columns, maxLeft),
      top: startY + spot(row, rows, maxTop),
      rotate: between(-7, 7, random),
    };
  });
}
