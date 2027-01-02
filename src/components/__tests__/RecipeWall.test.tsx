// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RecipeWall } from "@/components/homepage/RecipeCards";
import { RECIPE_DETAILS } from "@/lib/example-recipe-details";
import { EXAMPLE_RECIPES } from "@/lib/example-recipes";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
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
  act(() => root.render(<RecipeWall look="picture" />));
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it("has a button for every recipe, once for the keyboard", () => {
  const labels = [...host.querySelectorAll("button:not([tabindex='-1'])")].map((button) =>
    button.getAttribute("aria-label")
  );
  for (const { title } of EXAMPLE_RECIPES)
    expect(labels.filter((label) => label === `View ${title}`)).toHaveLength(1);
});

it("opens the chosen recipe in the shared drawer", async () => {
  const { title, food } = EXAMPLE_RECIPES[1];
  act(() => host.querySelector<HTMLButtonElement>(`[aria-label="View ${title}"]`)!.click());
  await vi.waitFor(() => expect(document.querySelector("[role=dialog]")).not.toBeNull(), 5000);
  expect(document.querySelector("[role=dialog]")!.textContent).toContain(
    RECIPE_DETAILS[food].rest[0].name
  );
});
