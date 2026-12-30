import { describe, expect, it } from "vitest";
import { ingredientMentions } from "../ingredient-mentions";

const named = (text: string, ...ingredients: string[]) =>
  ingredientMentions(text, ingredients).map(({ start, end }) => text.slice(start, end));

describe("ingredientMentions", () => {
  it("finds shortened names in reading order", () => {
    expect(
      named("Whisk the miso and soy sauce into the broth.", "soy sauce", "white miso paste")
    ).toEqual(["miso", "soy sauce"]);
  });

  it("finds singulars and plurals, whatever the case", () => {
    expect(named("Eggs first, then one tomato.", "large egg", "ripe tomatoes")).toEqual([
      "Eggs",
      "tomato",
    ]);
  });

  it("does not take a describing word for the ingredient", () => {
    expect(named("Cook until brown and fresh.", "brown sugar", "fresh ginger")).toEqual([]);
  });

  it("takes the last word of a name when only one ingredient ends in it", () => {
    const text = "Toss with the oil and olives.";
    expect(named(text, "extra virgin olive oil", "kalamata olives")).toEqual(["oil", "olives"]);
    expect(named("Heat the oil.", "olive oil", "sesame oil")).toEqual([]);
    expect(named("Cut in half.", "half and half")).toEqual([]);
  });

  it("only matches whole words", () => {
    expect(named("Peel the eggplant.", "eggs")).toEqual([]);
  });

  it("prefers the longer name where two overlap", () => {
    const text = "Stir in the tomato paste, then the tomatoes.";
    expect(named(text, "tomatoes", "tomato paste")).toEqual(["tomato paste", "tomatoes"]);
  });

  it("marks an ingredient once, even when it is listed twice", () => {
    expect(named("Melt the butter. Brown the butter.", "butter", "butter, softened")).toEqual([
      "butter",
    ]);
  });

  it("leaves out ingredients without an illustration", () => {
    expect(named("Add the shatkora.", "shatkora")).toEqual([]);
  });

  it("copes with characters that mean something in a pattern", () => {
    expect(named("Add the butter.", "butter (1 stick) + more*", "")).toEqual(["butter"]);
  });
});
