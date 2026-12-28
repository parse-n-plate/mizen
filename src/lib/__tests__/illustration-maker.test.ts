import { describe, expect, it } from "vitest";
import {
  STARTERS,
  review,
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
