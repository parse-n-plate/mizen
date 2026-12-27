/** How long the Negis stay after the click, in milliseconds. */
export const SPROUTS_VISIBLE_MS = 2200;

export type Sprout = {
  /** Center, in px from the left. */
  x: number;
  height: number;
  rotate: number;
  /** Seconds before it pops up. */
  delay: number;
};

/** A row of Negis along the bottom of the screen, uneven like a garden bed. */
export function growSprouts(width: number, random: () => number = Math.random): Sprout[] {
  const small = width < 640;
  const count = Math.max(4, Math.min(16, Math.round(width / (small ? 62 : 92))));
  const cell = width / count;
  const between = (min: number, max: number) => min + (max - min) * random();
  return Array.from({ length: count }, (_, i) => ({
    x: cell * (i + between(0.35, 0.65)),
    height: small ? between(84, 124) : between(104, 168),
    rotate: between(-9, 9),
    delay: between(0, 0.4),
  }));
}
