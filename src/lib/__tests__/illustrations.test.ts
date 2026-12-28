import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { catalog } from "../../../illustrations/catalog.mjs";
import { renderSvg } from "../../../illustrations/render.mjs";

type Layer = { shape: [number, number][]; paint?: string; inside?: Layer[] };
type Illustration = { id: string; name: string; original?: string; layers: Layer[] };

const illustrations = catalog as unknown as Illustration[];
const assets = join(process.cwd(), "public/assets");

/** Shapes the viewer sees whole. Shading inside a shape may overshoot it on purpose. */
const visible = (layers: Layer[]): Layer[] =>
  layers.flatMap((layer) => (layer.paint ? [layer] : visible(layer.inside ?? [])));

describe("illustrations", () => {
  it("uses each name once", () => {
    const ids = illustrations.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(illustrations.map((item) => [item.id, item] as const))(
    "%s fits the canvas and its exported file is current",
    (id, item) => {
      for (const [x, y] of visible(item.layers).flatMap(({ shape }) => shape)) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(Math.max(x, y)).toBeLessThanOrEqual(128);
      }
      const svg = renderSvg(item as never);
      expect(svg).not.toMatch(/NaN|undefined/);
      expect(readFileSync(join(assets, "illustrations", `${id}.svg`), "utf8")).toBe(svg);
      if (item.original) expect(existsSync(join(assets, item.original))).toBe(true);
    }
  );
});
