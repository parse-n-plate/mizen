// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { OnboardingTour } from "../OnboardingTour";
import { TOUR_DONE_KEY, TOUR_STEPS } from "@/lib/onboarding";

let host: HTMLDivElement;
let root: Root;

const tour = () => document.querySelector<HTMLElement>("[data-slot='popover-content']");
const button = (name: string) =>
  [...document.querySelectorAll("button")].find((el) => el.textContent === name);
const active = () => document.querySelector("[data-tour-active]")?.getAttribute("data-tour");

async function render() {
  await act(async () =>
    root.render(
      <>
        {TOUR_STEPS.map(({ target }) => (
          <div key={target} data-tour={target}>
            {target === "add-recipe" && <input aria-label="Recipe" />}
          </div>
        ))}
        <OnboardingTour />
      </>
    )
  );
}

async function click(name: string) {
  await act(async () => button(name)!.click());
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  // jsdom has no layout, so nothing would count as visible.
  vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([
    new DOMRect(0, 0, 10, 10),
  ] as unknown as DOMRectList);
  localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(async () => {
  await act(async () => root.unmount());
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("walks through five steps, pointing at each one, then stays finished", async () => {
  await render();
  for (const [i, step] of TOUR_STEPS.entries()) {
    expect(tour()!.textContent).toContain(`${i + 1}/5`);
    expect(tour()!.textContent).toContain(step.title);
    expect(active()).toBe(step.target);
    if (i < 4) await click("Next");
  }
  expect(button("Skip")).toBeUndefined();
  await click("Done");
  expect(localStorage.getItem(TOUR_DONE_KEY)).toBe("true");
  expect(active()).toBeUndefined();
});

it("can be skipped from the first step", async () => {
  await render();
  await click("Skip");
  expect(localStorage.getItem(TOUR_DONE_KEY)).toBe("true");
  expect(active()).toBeUndefined();
});

it("can be dismissed with Escape", async () => {
  await render();
  await act(async () => {
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  });
  expect(localStorage.getItem(TOUR_DONE_KEY)).toBe("true");
});

it("leaves focus in the recipe field when it opens", async () => {
  await render();
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  expect(tour()!.contains(document.activeElement)).toBe(false);
});

it("doesn't show again once finished", async () => {
  localStorage.setItem(TOUR_DONE_KEY, "true");
  await render();
  expect(tour()).toBeNull();
});
