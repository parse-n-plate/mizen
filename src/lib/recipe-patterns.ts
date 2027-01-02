import type { CSSProperties } from "react";
import type { Dish } from "@/lib/example-recipes";

type RecipePattern = {
  kind: "checks" | "gingham" | "stripes" | "dots";
  /** The card itself. */
  color: string;
  /** The pattern on top, tinted by `strength` (percent). */
  ink: string;
  strength: number;
  /** Pixels from one repeat to the next. */
  size: number;
  /** Pixels across each square, stripe, dot or line. */
  thickness: number;
  /** Degrees. */
  angle: number;
  /** The title's color, where white is too faint on the card. */
  title?: string;
};

const INK = { ink: "#ffffff", strength: 13 };

/** A color and a kitchen pattern per dish: tiles, tea towels, and a pie's lattice. */
export const RECIPE_PATTERNS: Record<Dish, RecipePattern> = {
  taco: {
    kind: "checks",
    color: "oklch(0.5939 0.1727 133)",
    ...INK,
    size: 44,
    thickness: 22,
    angle: 0,
  },
  soup: { kind: "gingham", color: "#14704c", ...INK, size: 36, thickness: 18, angle: 0 },
  loaf: {
    kind: "stripes",
    color: "oklch(0.617 0.2267 15.8)",
    ...INK,
    size: 24,
    thickness: 10,
    angle: 0,
  },
  curry: {
    kind: "dots",
    color: "oklch(0.8025 0.1792 93.5)",
    ...INK,
    strength: 28,
    title: "#1c1917",
    size: 36,
    thickness: 12,
    angle: 0,
  },
  salmon: { kind: "checks", color: "#ec6102", ...INK, size: 40, thickness: 20, angle: 45 },
  pie: { kind: "gingham", color: "#e92b7e", ...INK, size: 34, thickness: 12, angle: 45 },
  stew: { kind: "stripes", color: "#6440b0", ...INK, size: 28, thickness: 14, angle: 90 },
  pasta: { kind: "stripes", color: "#1c5fd0", ...INK, size: 16, thickness: 5, angle: 45 },
};

/** The pattern layer's background. Its angle is left to the layer, so every kind can turn. */
export function patternBackground({
  kind,
  ink,
  strength,
  size,
  thickness,
}: RecipePattern): CSSProperties {
  const tint = `color-mix(in srgb, ${ink} ${strength}%, transparent)`;
  const stripes = (angle: number) =>
    `repeating-linear-gradient(${angle}deg, ${tint} 0 ${thickness}px, transparent ${thickness}px ${size}px)`;
  /** One tile, and again half a tile over and down. */
  const staggered = (image: string): CSSProperties => ({
    backgroundImage: `${image}, ${image}`,
    backgroundSize: `${size}px ${size}px`,
    backgroundPosition: `0 0, ${size / 2}px ${size / 2}px`,
  });

  switch (kind) {
    case "checks":
      return staggered(
        `conic-gradient(from 270deg at ${thickness}px ${thickness}px, ${tint} 90deg, transparent 0)`
      );
    case "gingham":
      return { backgroundImage: `${stripes(0)}, ${stripes(90)}` };
    case "stripes":
      return { backgroundImage: stripes(90) };
    case "dots":
      return staggered(
        `radial-gradient(circle, ${tint} ${thickness / 2}px, transparent ${thickness / 2 + 0.5}px)`
      );
  }
}
