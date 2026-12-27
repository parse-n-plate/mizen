// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeatureExplorer } from "@/components/FeatureExplorer";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FEATURE_DETAILS } from "@/lib/feature-details";
import { HOMEPAGE_DRAFT_DEFAULTS, type FeaturesLayout } from "@/lib/homepage-layout";
import { PRODUCT_FEATURES } from "@/lib/product-copy";

// HeartButton asks for hover support as it loads, so this has to exist before the imports run.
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

const render = (layout: FeaturesLayout) =>
  act(() =>
    root.render(
      <TooltipProvider>
        <FeatureExplorer layout={layout} />
      </TooltipProvider>
    )
  );
const button = (name: string) =>
  [...host.querySelectorAll("button")].find((element) => element.textContent?.startsWith(name))!;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

describe("FeatureExplorer", () => {
  it("shows the board by default and keeps the draft sections off", () => {
    expect(HOMEPAGE_DRAFT_DEFAULTS).toEqual({
      flow: "current",
      hero: "current",
      features: "board",
      homeCooks: false,
      examples: "off",
      assistant: false,
      pictureBackgrounds: true,
      about: "current",
      signoff: "pen",
    });
    render(HOMEPAGE_DRAFT_DEFAULTS.features);
    const titles = [...host.querySelectorAll("h3")]
      .filter((title) => !title.closest("[inert]"))
      .map((title) => title.textContent);
    expect(titles).toEqual(PRODUCT_FEATURES.map((feature) => feature.title));
  });

  it("opens one feature at a time in the expand layout", () => {
    render("expand");
    act(() => button("Scale the servings").click());
    expect(button("Scale the servings").getAttribute("aria-expanded")).toBe("true");
    expect(host.textContent).toContain(FEATURE_DETAILS.servings[0]);
    act(() => button("Prep notes").click());
    const open = [...host.querySelectorAll('[aria-expanded="true"]')];
    expect(open.filter((element) => !element.closest("[inert]"))).toHaveLength(1);
  });

  it("keeps the pictures out of the keyboard and screen reader order", () => {
    render("board");
    expect(host.querySelectorAll("[aria-hidden]:has(> [inert])")).toHaveLength(
      PRODUCT_FEATURES.length
    );
    const controls = host.querySelectorAll("button, input, [role=slider], li [tabindex]");
    expect(controls.length).toBeGreaterThan(0);
    for (const control of controls) {
      expect(control.closest("[inert]")).not.toBeNull();
    }
  });

  it("takes the other features out of reach in the focus layout", () => {
    render("focus");
    act(() => button("Measure your way").click());
    expect(host.querySelectorAll("li[inert]")).toHaveLength(PRODUCT_FEATURES.length - 1);
    act(() => button("Show all").click());
    expect(host.querySelectorAll("li[inert]")).toHaveLength(0);
  });
});
