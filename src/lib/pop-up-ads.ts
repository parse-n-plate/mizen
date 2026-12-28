import ChefHat from "@solar-icons/react/csr/food/ChefHat";
import DonutBitten from "@solar-icons/react/csr/food/DonutBitten";
import Ladle from "@solar-icons/react/csr/food/Ladle";
import Whisk from "@solar-icons/react/csr/food/Whisk";
import Letter from "@solar-icons/react/csr/messages/Letter";
import Sale from "@solar-icons/react/csr/money/Sale";
import Fire from "@solar-icons/react/csr/nature/Fire";
import DocumentText from "@solar-icons/react/csr/notes/DocumentText";
import Book from "@solar-icons/react/csr/school/Book";
import Alarm from "@solar-icons/react/csr/time/Alarm";
import DangerTriangle from "@solar-icons/react/csr/ui/DangerTriangle";
import Gift from "@solar-icons/react/csr/ui/Gift";

/** Easter egg: ads for the sticker in the About note. One for each spot on a wide screen, so none repeat. */
const ADS: {
  text: string;
  Icon: typeof Fire;
  color: string;
  /** Second color, for icons with a part inside. */
  inner?: string;
  /** Blue header instead of red. On the warm icons, so the two contrast. */
  blue?: boolean;
  /** A larger window, for the longer lines. */
  big?: boolean;
}[] = [
  { text: "Wait! Don\u2019t go!", Icon: DangerTriangle, color: "#f5a300", blue: true },
  { text: "Hot pans near you", Icon: Fire, color: "#ff4d1c", inner: "#ffc21a" },
  { text: "You won a whisk!", Icon: Whisk, color: "#3b8ff3" },
  {
    text: "Before the recipe, here\u2019s my whole life story. Part 9 of 32.",
    Icon: Book,
    color: "#8b5cf6",
    big: true,
  },
  {
    text: "Chefs hate this one weird trick for boiling water",
    Icon: ChefHat,
    color: "#0fa3a3",
    big: true,
  },
  { text: "Free tomato inside", Icon: Gift, color: "#e8352b", blue: true },
  {
    text: "Join all 47 of our newsletters to see the ingredients",
    Icon: Letter,
    color: "#2f7df6",
    big: true,
  },
  { text: "This fish is on sale", Icon: Sale, color: "#ec4899", blue: true },
  {
    text: "We use cookies. Sadly, not the kind you can eat.",
    Icon: DonutBitten,
    color: "#b8713a",
    blue: true,
    big: true,
  },
  { text: "Only 3 forks left!", Icon: Alarm, color: "#e8352b", blue: true },
  { text: "Recipe in 9,000 words", Icon: DocumentText, color: "#6366f1" },
  { text: "Spin to win a ladle", Icon: Ladle, color: "#4f9a0c" },
];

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

/** The part of the window to fill. In very tall windows, a normal screen's height around the click. */
export function screenBand(windowHeight: number, clickY: number) {
  const height = Math.min(windowHeight, 900);
  return { height, top: Math.min(Math.max(clickY - height / 2, 0), windowHeight - height) };
}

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
 */
export function placeAds(
  viewport: { width: number; height: number },
  clickY: number,
  random: () => number = Math.random
): PlacedAd[] {
  const small = viewport.width < 640;
  const [columns, rows] = small ? [2, 4] : [4, 3];
  const { top: startY, height } = screenBand(viewport.height, clickY);
  const edge = 8;

  // About a third are big, on any screen.
  const count = columns * rows;
  const bigCount = Math.round(count / 3);
  const pick = (big: boolean, amount: number) =>
    shuffle(
      ADS.filter((ad) => Boolean(ad.big) === big),
      random
    ).slice(0, amount);
  const ads = shuffle([...pick(true, bigCount), ...pick(false, count - bigCount)], random);
  const cells = shuffle(
    Array.from({ length: count }, (_, i) => i),
    random
  );
  return cells.map((cell, i) => {
    const ad = ads[i];
    const [min, max] = ad.big ? (small ? [206, 232] : [276, 316]) : small ? [146, 168] : [164, 212];
    const width = between(min, max, random);
    const maxLeft = viewport.width - width - edge;
    const maxTop = height - adHeight(width) - edge;
    const column = cell % columns;
    const row = Math.floor(cell / columns);
    // Anywhere in the middle of its cell, so they look scattered and still spread out.
    const spot = (index: number, count: number, max: number) =>
      edge + ((index + between(0.1, 0.9, random)) / count) * (max - edge);
    return {
      ...ad,
      width,
      left: spot(column, columns, maxLeft),
      top: startY + spot(row, rows, maxTop),
      rotate: between(-7, 7, random),
    };
  });
}
