// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FlowSections } from "@/components/FlowSections";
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

describe("FlowSections", () => {
  it.each([
    ["recipe", ["import-heading", "prep-heading", "cook-heading", "features-heading"]],
    ["keep", ["import-heading", "examples-heading", "features-heading"]],
    ["short", ["three-heading", "examples-heading"]],
    ["steps", ["save-heading", "prep-heading", "cook-heading", "examples-heading"]],
  ] as const)("tells the %s flow in order", (flow, headings) => {
    act(() =>
      root.render(
        <TooltipProvider>
          <FlowSections flow={flow} />
        </TooltipProvider>
      )
    );
    expect([...host.querySelectorAll("h2")].map((heading) => heading.id)).toEqual(headings);
  });
});
