// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RecipeDeckCard } from "@/components/homepage/RecipeDeckCard";
import { RecipePictureCard } from "@/components/homepage/RecipePictureCard";
import { RECIPE_DETAILS, toParsedRecipe } from "@/lib/example-recipe-details";
import { EXAMPLE_RECIPES } from "@/lib/example-recipes";

const push = vi.fn();
const setRecipe = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/context/RecipeContext", () => ({ useRecipe: () => ({ setRecipe }) }));

const [tacos] = EXAMPLE_RECIPES;
const { rest, steps } = RECIPE_DETAILS[tacos.food];
vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<RecipeDeckCard recipe={tacos} />));
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("switches from ingredients to steps", () => {
  expect(host.textContent).toContain(tacos.ingredients[0].name);
  const cook = [...host.querySelectorAll("[role=tab]")].find((tab) => tab.textContent === "Cook")!;
  act(() => cook.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 })));
  expect(cook.getAttribute("aria-selected")).toBe("true");
  expect(host.textContent).toContain(steps[0].title);
  expect(host.textContent).not.toContain(tacos.ingredients[0].name);
});

it("previews the recipe in a drawer, then opens it in the app", () => {
  act(() => host.querySelector<HTMLButtonElement>(`[aria-label="View ${tacos.title}"]`)!.click());
  const drawer = document.querySelector("[role=dialog]")!;
  expect(drawer.textContent).toContain(rest[0].name);
  expect(push).not.toHaveBeenCalled();

  const button = (label: string) =>
    [...drawer.querySelectorAll("button")].find((item) => item.textContent?.startsWith(label))!;
  act(() =>
    button("Cook").dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }))
  );
  expect(drawer.textContent).toContain(steps.at(-2)!.title);
  expect(drawer.textContent).not.toContain(steps.at(-1)!.title);

  act(() => button("Open full recipe").click());
  expect(setRecipe).toHaveBeenCalledWith(toParsedRecipe(tacos));
  expect(push).toHaveBeenCalledWith("/recipe");
});

it("shows every recipe as a picture card that opens the same drawer", () => {
  act(() =>
    root.render(EXAMPLE_RECIPES.map((item) => <RecipePictureCard key={item.food} recipe={item} />))
  );
  expect(host.querySelectorAll("h3")).toHaveLength(EXAMPLE_RECIPES.length);
  expect(host.textContent).toContain(tacos.ingredients[0].name);
  act(() => host.querySelector<HTMLButtonElement>(`[aria-label="View ${tacos.title}"]`)!.click());
  expect(document.querySelector("[role=dialog]")!.textContent).toContain(rest[0].name);
});
