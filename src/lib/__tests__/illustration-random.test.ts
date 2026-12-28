import { describe, expect, it } from "vitest";
import {
  STARTERS,
  TABS,
  drawDraft,
  partsOf,
  review,
  type Dish,
  type Spec,
} from "../illustration-maker";
import { randomDraft, randomPart } from "../illustration-random";

/** The same numbers every run, so a failure can be repeated. */
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

describe.each(TABS)("random $label", ({ id: tab }) => {
  it("always draws, follows the rules, and varies", () => {
    const random = seeded(7);
    const drawings = Array.from({ length: 60 }, () => {
      const draft = randomDraft(tab, random);
      if (draft.kind === "dish") expect(review(draft.data as Dish)).toEqual([]);
      const svg = drawDraft("random", draft);
      expect(svg).not.toMatch(/NaN|undefined/);
      return svg;
    });
    expect(new Set(drawings).size).toBeGreaterThan(40);
  });
});

describe("random part", () => {
  const random = seeded(11);
  const cases = STARTERS.flatMap((starter) =>
    partsOf(starter.kind)
      .filter((part) => part !== "start")
      .map((part) => ({ starter, part, name: `${starter.name}: ${part}` }))
  );

  it.each(cases)("$name changes the drawing and nothing else", ({ starter, part }) => {
    const next = randomPart(starter, part, starter.group, random);
    expect(drawDraft("random", next)).not.toBe(drawDraft("random", starter));
    expect(drawDraft("random", next)).not.toMatch(/NaN|undefined/);
    expect([next.name, next.from, next.kind]).toEqual([starter.name, starter.from, starter.kind]);

    if (starter.kind === "dish") {
      const [before, after] = [starter.data, next.data as Dish];
      const old = review(before);
      expect(review(after).filter((note) => !old.includes(note))).toEqual([]);
      if (part !== "vessel") {
        // Filling a dish may take the lid off. The rest of the vessel stays.
        expect([after.vessel, after.tone, after.width]).toEqual([
          before.vessel,
          before.tone,
          before.width,
        ]);
      }
      if (part !== "food") expect(after.food).toEqual(before.food);
      if (part !== "toppings") expect(after.accents).toEqual(before.accents);
      if (part !== "tool") expect(after.tool).toEqual(before.tool);
    } else {
      const [before, after] = [starter.data, next.data as Spec];
      const changed = Object.keys(after).filter((key) => after[key] !== before[key]);
      const isColor = (key: string) =>
        typeof after[key] === "string" && /^[a-z]+$/.test(String(after[key]));
      if (part === "color") expect(changed.every(isColor)).toBe(true);
      else expect(changed.some((key) => /color/i.test(key))).toBe(false);
    }
  });
});
