// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { RecipeDeckCard } from "@/components/RecipeDeckCard";
import { TooltipProvider } from "@/components/ui/tooltip";
import { EXAMPLE_RECIPES, toParsedRecipe } from "@/lib/example-recipes";

const push = vi.fn();
const setRecipe = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/context/RecipeContext", () => ({ useRecipe: () => ({ setRecipe }) }));

const [tacos] = EXAMPLE_RECIPES;
let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() =>
    root.render(
      <TooltipProvider>
        <RecipeDeckCard recipe={tacos} />
      </TooltipProvider>
    )
  );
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
  expect(host.textContent).toContain(tacos.steps[0].title);
  expect(host.textContent).not.toContain(tacos.ingredients[0].name);
});

it("opens the whole recipe in the app", () => {
  const open = host.querySelector<HTMLButtonElement>(
    `[aria-label="Open ${tacos.title} in Mizen"]`
  )!;
  act(() => open.click());
  expect(setRecipe).toHaveBeenCalledWith(toParsedRecipe(tacos));
  expect(push).toHaveBeenCalledWith("/recipe");
});
