import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { catalog } from "../../../illustrations/catalog.mjs";
import { visiblePoints } from "../../../illustrations/layers.mjs";
import { renderSvg } from "../../../illustrations/render.mjs";
import { BRAND_ICONS } from "../brand-icons";

type Layer = { shape: [number, number][]; paint?: string; inside?: Layer[] };
type Illustration = { id: string; name: string; original?: string; layers: Layer[] };

const illustrations = catalog as unknown as Illustration[];
const assets = join(process.cwd(), "public/assets");

describe("illustrations", () => {
  it("uses each name once", () => {
    const ids = illustrations.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(illustrations.map((item) => [item.id, item] as const))(
    "%s fits the canvas and its exported file is current",
    (id, item) => {
      for (const [x, y] of visiblePoints(item.layers) as number[][]) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(Math.max(x, y)).toBeLessThanOrEqual(128);
      }
      const svg = renderSvg(item as never);
      expect(svg).not.toMatch(/NaN|undefined/);
      expect(readFileSync(join(assets, "illustrations", `${id}.svg`), "utf8")).toBe(svg);
      if (item.original) expect(existsSync(join(assets, item.original))).toBe(true);
    }
  );

  it.each(BRAND_ICONS.filter(({ src }) => src.includes("/illustrations/")))(
    "sizes $id to its artwork",
    ({ src, aspect }) => {
      const svg = readFileSync(join(process.cwd(), "public", src), "utf8");
      const [, width, height] = svg.match(/width="(\d+)" height="(\d+)"/)!;
      expect(aspect).toBeCloseTo(Number(width) / Number(height));
    }
  );
});
