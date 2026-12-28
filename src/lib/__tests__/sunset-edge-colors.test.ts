import { describe, expect, it } from "vitest";
import {
  computeSunsetEdgeColors,
  HERO_SKY,
  SUNSET_FIRST_PAINT_COLORS,
  SUNSET_PALETTE,
} from "../sunset-edge-colors";

const viewport = { viewportHeight: 800 };

describe("computeSunsetEdgeColors", () => {
  it("returns the plain page color when the sky is below the viewport (light)", () => {
    expect(
      computeSunsetEdgeColors({
        theme: "light",
        ...viewport,
        page: { top: 0, height: 4000, width: 390 },
        sky: { top: 2620, height: 1380, width: 390 },
      })
    ).toEqual({ top: SUNSET_PALETTE.light.base, bottom: SUNSET_PALETTE.light.base });
  });

  it("matches the deepest sky color at the bottom of the page (light)", () => {
    // Scrolled to the very end: page bottom sits at the viewport bottom.
    const colors = computeSunsetEdgeColors({
      theme: "light",
      ...viewport,
      page: { top: -3200, height: 4000, width: 390 },
      sky: { top: -580, height: 1380, width: 390 },
    });
    expect(colors.bottom).toBe(SUNSET_PALETTE.light.skyEnd);
    // The top edge is partway into the sky, so it is tinted but not white.
    expect(colors.top).not.toBe(SUNSET_PALETTE.light.base);
  });

  it("clamps overscroll to the nearest page color", () => {
    const colors = computeSunsetEdgeColors({
      theme: "light",
      ...viewport,
      page: { top: -3300, height: 4000, width: 390 }, // rubber-banded past the end
      sky: { top: -680, height: 1380, width: 390 },
    });
    expect(colors.bottom).toBe(SUNSET_PALETTE.light.skyEnd);
  });

  it("uses the flat dark page color at both edges (dark)", () => {
    expect(
      computeSunsetEdgeColors({
        theme: "dark",
        ...viewport,
        page: { top: -3200, height: 4000, width: 390 },
        sky: { top: -580, height: 1380, width: 390 },
      })
    ).toEqual({ top: SUNSET_PALETTE.dark.base, bottom: SUNSET_PALETTE.dark.base });
  });
});

describe("computeSunsetEdgeColors with a fading sky", () => {
  const input = {
    theme: "light" as const,
    viewportHeight: 844,
    page: { top: -2000, height: 4000, width: 390 },
    sky: { top: -580, height: 1380, width: 390 },
  };

  it("stays white while the sky is hidden", () => {
    const colors = computeSunsetEdgeColors({ ...input, skyOpacity: 0 });
    expect(colors.bottom).toBe(SUNSET_PALETTE.light.base);
  });

  it("reaches the deepest sky color once the sky is fully shown", () => {
    const colors = computeSunsetEdgeColors({ ...input, skyOpacity: 1 });
    expect(colors.bottom).toBe(SUNSET_PALETTE.light.skyEnd);
  });

  it("is in between while the sky fades in", () => {
    const half = computeSunsetEdgeColors({ ...input, skyOpacity: 0.5 }).bottom;
    expect(half).not.toBe(SUNSET_PALETTE.light.base);
    expect(half).not.toBe(SUNSET_PALETTE.light.skyEnd);
  });
});

describe("computeSunsetEdgeColors over the hero", () => {
  const at = (theme: "light" | "dark", scrolled: number) =>
    computeSunsetEdgeColors({
      theme,
      viewportHeight: 844,
      page: { top: -scrolled, height: 4900, width: 390 },
      hero: { top: -scrolled, height: 1000, width: 390 },
    }).top;

  it.each(["light", "dark"] as const)("follows the hero's sky down to the page (%s)", (theme) => {
    expect(at(theme, 0)).toBe(HERO_SKY[theme][0][0]);
    expect(at(theme, HERO_SKY[theme][1][1] * 1000)).toBe(HERO_SKY[theme][1][0]);
    expect(at(theme, 960)).toBe(SUNSET_PALETTE[theme].base);
    expect(at(theme, 1400)).toBe(SUNSET_PALETTE[theme].base);
  });

  it("starts on the hero's blue before the page is measured", () => {
    expect(SUNSET_FIRST_PAINT_COLORS.light.top).toBe(HERO_SKY.light[0][0]);
    expect(SUNSET_FIRST_PAINT_COLORS.dark.top).toBe(HERO_SKY.dark[0][0]);
  });
});
