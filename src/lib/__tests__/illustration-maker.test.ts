import { describe, expect, it } from "vitest";
import { buildDish } from "../../../illustrations/dish.mjs";
import { buildDrawing } from "../../../illustrations/drawings.mjs";
import {
  SHELVES,
  STARTERS,
  TOPPINGS,
  VESSELS,
  drawDraft,
  draftEntry,
  review,
  specChoices,
  specDials,
  specHandles,
  specSvg,
  partsOf,
  toDials,
  toDish,
  toId,
  toSvg,
  toToppings,
  toppingKinds,
  type Dish,
  type Spec,
} from "../illustration-maker";

const dishes = STARTERS.flatMap((item) =>
  item.kind === "dish" ? [{ ...item, data: item.data as Dish }] : []
);
const specs = STARTERS.flatMap((item) =>
  item.kind === "dish" ? [] : [{ ...item, kind: item.kind, data: item.data as Spec }]
);
const paste = (text: string) => new Function(`return [${text}]`)()[0];
type Layers = { shape: number[][]; paint?: string; inside?: Layers }[];
const visible = (layers: Layers): number[][] =>
  layers.flatMap(({ shape, paint, inside = [] }) => (paint ? shape : visible(inside)));

describe("dish maker", () => {
  it.each(dishes.map((item) => [item.from, item] as const))(
    "opens and copies %s without changing the drawing, and it follows the composition rules",
    (id, { data, ...rest }) => {
      const patches = data.food?.[0] === "liquid" ? data.food[2] : undefined;
      const edited = toDish(toDials(data), toToppings(data), patches);
      expect(toSvg(id, edited)).toBe(toSvg(id, data));
      const entry = paste(draftEntry({ ...rest, kind: "dish", data: edited }, "dish"));
      expect(entry).toMatchObject({ id: toId(rest.name), name: rest.name, group: "dish" });
      expect(toSvg(id, entry.dish)).toBe(toSvg(id, data));
      expect(review(data)).toEqual([]);
    }
  );

  it.each(VESSELS)("keeps a %s on the canvas at both ends of every dial", (vessel) => {
    for (const width of [0.7, 1.15])
      for (const depth of [0.6, 1.15])
        for (const handles of ["none", "long", "loops"])
          for (const [lid, fire] of [
            [false, false],
            [true, false],
            [false, true],
            [true, true],
          ]) {
            const dish = { vessel, width, depth, handles, lid, fire };
            const values = visible(buildDish(dish as never) as Layers).flat();
            const label = JSON.stringify(dish);
            expect(values.some(Number.isNaN), label).toBe(false);
            expect(Math.min(...values), label).toBeGreaterThanOrEqual(0);
            expect(Math.max(...values), label).toBeLessThanOrEqual(128);
          }
  });

  it("keeps the variant and color of every topping", () => {
    for (const kind of TOPPINGS) {
      for (const variant of toppingKinds(kind)) {
        const dish: Dish = {
          vessel: "bowl",
          accents: [
            [`${kind}/${variant}`, 0, 0],
            [`${kind}/${variant}`, 0.4, 0, 1, 0, "purple"],
          ],
        };
        expect(toSvg("x", toDish(toDials(dish), toToppings(dish)))).toBe(toSvg("x", dish));
      }
    }
  });

  it("says when a lid hides the food", () => {
    expect(review({ vessel: "pot", food: ["liquid"] })).toHaveLength(1);
    expect(review({ vessel: "pot", lid: false, food: ["liquid"] })).toEqual([]);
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
  const starters = specs.filter((item) => item.kind === kind);

  it.each(starters.map((item) => [item.from, item] as const))(
    "opens %s and copies it without changing the drawing",
    (id, { data: spec, ...rest }) => {
      const values = Object.fromEntries(
        specDials(kind, spec).map(({ key, value }) => [key, value])
      );
      const edited = { ...spec, ...values };
      expect(specSvg(kind, id, edited)).toBe(specSvg(kind, id, spec));

      const entry = paste(draftEntry({ ...rest, data: edited }, rest.group));
      expect(entry.group).toBe(rest.group);
      expect(entry[kind]).toEqual(spec);
    }
  );

  it.each(starters.map((item) => [item.from, item] as const))(
    "draws %s at both ends of every dial",
    (id, { data: spec }) => {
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

it.each(specs.map((item) => [item.from, item] as const))(
  "offers shapes for %s that draw, starting with the one it has",
  (id, { kind, data }) => {
    const sections = specChoices(kind, data, data);
    expect(sections.length).toBeGreaterThan(0);
    const dials = specDials(kind, data);
    for (const { key, options } of sections) {
      const dial = dials.find((item) => item.key === key)!;
      if (key === "length" || key === "width" || key === "lean") {
        expect(options.map(({ value }) => value)).toContain(dial.value);
      }
      for (const { value } of options) {
        expect(specSvg(kind, id, { ...data, [key]: value })).not.toMatch(/NaN|undefined/);
        if ("range" in dial) {
          expect(value).toBeGreaterThanOrEqual(dial.range[0]);
          expect(value).toBeLessThanOrEqual(dial.range[1]);
        }
      }
    }
  }
);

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
  for (const { from: id, data: spec } of specs.filter(({ kind }) => kind === "drawing")) {
    for (const lean of [-45, 1, 30, 45]) {
      const layers = buildDrawing({ ...spec, lean } as never) as { shape: number[][] }[];
      const values = layers.flatMap(({ shape }) => shape.flat());
      expect(Math.min(...values), `${id} at ${lean}`).toBeGreaterThanOrEqual(0);
      expect(Math.max(...values), `${id} at ${lean}`).toBeLessThanOrEqual(128);
    }
  }
});

it("draws every saved icon", () => {
  for (const starter of STARTERS) expect(drawDraft("x", starter)).toContain("<svg");
});

it("offers variants only for icons that have them", () => {
  const withVariants = STARTERS.filter(({ kind, from }) => partsOf(kind, from)[0] === "variant");
  expect(withVariants.length).toBeGreaterThan(0);
  expect(withVariants.every(({ variant }) => variant)).toBe(true);
});

describe("shelves", () => {
  it("lists every icon once, with others from the same tab", () => {
    const listed = SHELVES.flatMap(({ icons }) => icons.map(({ from }) => from));
    expect(listed.toSorted()).toEqual(STARTERS.map(({ from }) => from).toSorted());
    for (const { icons } of SHELVES) {
      expect(new Set(icons.map(({ group }) => group)).size).toBe(1);
    }
  });
});
