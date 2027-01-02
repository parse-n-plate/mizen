// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { StepSections } from "@/components/homepage/StepSections";
import { TooltipProvider } from "@/components/ui/tooltip";

vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const observer = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  vi.stubGlobal("ResizeObserver", observer);
  vi.stubGlobal("IntersectionObserver", observer);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it("goes from saving to prepping to cooking", () => {
  act(() =>
    root.render(
      <TooltipProvider>
        <StepSections />
      </TooltipProvider>
    )
  );
  expect([...host.querySelectorAll("h2")].map((heading) => heading.id)).toEqual([
    "save-heading",
    "prep-heading",
    "cook-heading",
  ]);
});
