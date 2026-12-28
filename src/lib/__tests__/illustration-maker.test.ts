import { describe, expect, it } from "vitest";
import { buildDrawing } from "../../../illustrations/drawings.mjs";
import {
  STARTERS,
  review,
  specDials,
  specEntry,
  specHandles,
  specStarters,
  specSvg,
  toCatalogEntry,
  toDials,
  toDish,
  toId,
  toSvg,
  toToppings,
} from "../illustration-maker";

describe("illustration maker", () => {
  it.each(STARTERS.map((item) => [item.id, item] as const))(
    "opens %s without changing the drawing, and it follows the composition rules",
    (id, { dish }) => {
      const patches = dish.food?.[0] === "liquid" ? dish.food[2] : undefined;
      const edited = toDish(toDials(dish), toToppings(dish), patches);
      expect(toSvg(id, edited)).toBe(toSvg(id, dish));
      expect(review(dish)).toEqual([]);
    }
  );

  it("copies an entry that draws the same dish", () => {
    const { name, dish } = STARTERS.find(({ id }) => id === "ramen")!;
    const [entry] = new Function(`return [${toCatalogEntry(name, dish)}]`)();
    expect(entry).toMatchObject({ id: "ramen", name: "Ramen", group: "dish" });
    expect(toSvg("ramen", entry.dish)).toBe(toSvg("ramen", dish));
  });

  it("points out combinations the guide advises against", () => {
    expect(review({ vessel: "bowl", tone: "red", food: ["liquid", "red"] })).toHaveLength(1);
    expect(review({ vessel: "plate", food: ["rice"] })).toHaveLength(1);
    expect(review({ vessel: "saucepan", food: ["noodles"] })).toHaveLength(1);
  });

  it("makes safe file names", () => {
    expect(toId("  Crème brûlée! ")).toBe("creme-brulee");
    expect(toId("???")).toBe("untitled");
  });
});

describe.each(["tool", "ingredient", "drawing"] as const)("%s maker", (kind) => {
  const starters = specStarters(kind);

  it.each(starters.map((item) => [item.id, item] as const))(
    "opens %s and copies it without changing the drawing",
    (id, { name, spec }) => {
      const values = Object.fromEntries(
        specDials(kind, spec).map(({ key, value }) => [key, value])
      );
      const edited = { ...spec, ...values };
      expect(specSvg(kind, id, edited)).toBe(specSvg(kind, id, spec));

      const [entry] = new Function(`return [${specEntry(kind, name, edited)}]`)();
      expect(entry[kind]).toEqual(spec);
    }
  );

  it.each(starters.map((item) => [item.id, item] as const))(
    "draws %s at both ends of every dial",
    (id, { spec }) => {
      for (const dial of specDials(kind, spec)) {
        const values =
          "range" in dial
            ? dial.range.slice(0, 2)
            : "options" in dial
              ? dial.options
              : [true, false];
        for (const value of values) {
          expect(specSvg(kind, id, { ...spec, [dial.key]: value })).not.toMatch(/NaN|undefined/);
        }
      }
    }
  );
});

it("moves only the dragged part of an outline", () => {
  const spec = { family: "round" };
  const before = specHandles("ingredient", spec);
  const nudges = before.map((_, i): [number, number] => (i === 3 ? [-10, 4] : [0, 0]));
  const after = specHandles("ingredient", { ...spec, nudges });
  after.forEach(([x, y], i) => {
    expect(x - before[i][0]).toBeCloseTo(i === 3 ? -10 : 0);
    expect(y - before[i][1]).toBeCloseTo(i === 3 ? 4 : 0);
  });
});

it("keeps a leaned drawing on the canvas", () => {
  for (const { id, spec } of specStarters("drawing")) {
    for (const lean of [-45, 1, 30, 45]) {
      const layers = buildDrawing({ ...spec, lean } as never) as { shape: number[][] }[];
      const values = layers.flatMap(({ shape }) => shape.flat());
      expect(Math.min(...values), `${id} at ${lean}`).toBeGreaterThanOrEqual(0);
      expect(Math.max(...values), `${id} at ${lean}`).toBeLessThanOrEqual(128);
    }
  }
});
