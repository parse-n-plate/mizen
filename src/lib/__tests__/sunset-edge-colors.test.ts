import { describe, expect, it } from "vitest";
import {
  computeSunsetEdgeColors,
  HERO_SKY,
  isOverSky,
  SUNSET_FIRST_PAINT_COLORS,
  SUNSET_PALETTE,
} from "../sunset-edge-colors";

const viewport = { viewportHeight: 800 };

describe("computeSunsetEdgeColors", () => {
  it("returns the plain page color when the sky is below the viewport", () => {
    expect(
      computeSunsetEdgeColors({
        ...viewport,
        page: { top: 0, height: 4000, width: 390 },
        sky: { top: 2620, height: 1380, width: 390 },
      })
    ).toEqual({ top: SUNSET_PALETTE.base, bottom: SUNSET_PALETTE.base });
  });

  it("matches the deepest sky color at the bottom of the page", () => {
    // Scrolled to the very end: page bottom sits at the viewport bottom.
    const colors = computeSunsetEdgeColors({
      ...viewport,
      page: { top: -3200, height: 4000, width: 390 },
      sky: { top: -580, height: 1380, width: 390 },
    });
    expect(colors.bottom).toBe(SUNSET_PALETTE.skyEnd);
    // The top edge is partway into the sky, so it is tinted but not white.
    expect(colors.top).not.toBe(SUNSET_PALETTE.base);
  });

  it("clamps overscroll to the nearest page color", () => {
    const colors = computeSunsetEdgeColors({
      ...viewport,
      page: { top: -3300, height: 4000, width: 390 }, // rubber-banded past the end
      sky: { top: -680, height: 1380, width: 390 },
    });
    expect(colors.bottom).toBe(SUNSET_PALETTE.skyEnd);
  });
});

describe("computeSunsetEdgeColors with a fading sky", () => {
  const input = {
    viewportHeight: 844,
    page: { top: -2000, height: 4000, width: 390 },
    sky: { top: -580, height: 1380, width: 390 },
  };

  it("stays white while the sky is hidden", () => {
    const colors = computeSunsetEdgeColors({ ...input, skyOpacity: 0 });
    expect(colors.bottom).toBe(SUNSET_PALETTE.base);
  });

  it("reaches the deepest sky color once the sky is fully shown", () => {
    const colors = computeSunsetEdgeColors({ ...input, skyOpacity: 1 });
    expect(colors.bottom).toBe(SUNSET_PALETTE.skyEnd);
  });

  it("is in between while the sky fades in", () => {
    const half = computeSunsetEdgeColors({ ...input, skyOpacity: 0.5 }).bottom;
    expect(half).not.toBe(SUNSET_PALETTE.base);
    expect(half).not.toBe(SUNSET_PALETTE.skyEnd);
  });
});

describe("computeSunsetEdgeColors over the hero", () => {
  const at = (scrolled: number) =>
    computeSunsetEdgeColors({
      viewportHeight: 844,
      page: { top: -scrolled, height: 4900, width: 390 },
      hero: { top: -scrolled, height: 1000, width: 390 },
    }).top;

  it("follows the hero's sky down to the page", () => {
    expect(at(0)).toBe(HERO_SKY[0][0]);
    expect(at(HERO_SKY[1][1] * 1000)).toBe(HERO_SKY[1][0]);
    expect(at(960)).toBe(SUNSET_PALETTE.base);
    expect(at(1400)).toBe(SUNSET_PALETTE.base);
  });

  it("starts on the hero's blue before the page is measured", () => {
    expect(SUNSET_FIRST_PAINT_COLORS.top).toBe(HERO_SKY[0][0]);
  });
});

describe("isOverSky", () => {
  const input = {
    viewportHeight: 844,
    page: { top: 0, height: 5000, width: 390 },
    hero: { top: 0, height: 1000, width: 390 },
    sky: { top: 3620, height: 1380, width: 390 },
  };

  it("is true on the hero's blue and false once it has faded to white", () => {
    expect(isOverSky(100, input)).toBe(true);
    expect(isOverSky(900, input)).toBe(false);
  });

  it("is false on the white page and true on the closing sky", () => {
    expect(isOverSky(2000, input)).toBe(false);
    expect(isOverSky(3700, input)).toBe(false);
    expect(isOverSky(4200, input)).toBe(true);
  });

  it("is false while the closing sky is still hidden", () => {
    expect(isOverSky(4200, { ...input, skyOpacity: 0 })).toBe(false);
  });
});
