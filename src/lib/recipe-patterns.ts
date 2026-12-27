import type { CSSProperties } from "react";
import type { Dish } from "@/lib/example-recipes";

export const PATTERN_KINDS = ["checks", "gingham", "stripes", "dots", "scales", "plain"] as const;

export type RecipePattern = {
  kind: (typeof PATTERN_KINDS)[number];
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
};

const INK = { ink: "#ffffff", strength: 13 };

/** A color and a kitchen pattern per dish: tiles, tea towels, and a pie's lattice. */
export const RECIPE_PATTERNS: Record<Dish, RecipePattern> = {
  taco: { kind: "checks", color: "#c2410c", ...INK, size: 44, thickness: 22, angle: 0 },
  soup: { kind: "gingham", color: "#14704c", ...INK, size: 36, thickness: 18, angle: 0 },
  loaf: { kind: "stripes", color: "#94570f", ...INK, size: 24, thickness: 10, angle: 0 },
  curry: { kind: "dots", color: "#55740c", ...INK, size: 36, thickness: 12, angle: 0 },
  salmon: { kind: "scales", color: "#c93a35", ...INK, size: 40, thickness: 3, angle: 0 },
  pie: { kind: "gingham", color: "#b32a63", ...INK, size: 34, thickness: 12, angle: 45 },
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
    case "scales": {
      const outer = size / 2;
      const inner = Math.max(outer - thickness, 0);
      return staggered(
        `radial-gradient(circle at 50% 0, transparent ${inner}px, ${tint} ${inner + 0.5}px ${outer}px, transparent ${outer + 0.5}px)`
      );
    }
    case "plain":
      return {};
  }
}
