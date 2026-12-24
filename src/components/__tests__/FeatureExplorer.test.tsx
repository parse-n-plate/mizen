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
  it("keeps every draft off by default", () => {
    expect(HOMEPAGE_DRAFT_DEFAULTS).toEqual({
      features: "static",
      homeCooks: false,
      assistant: false,
    });
    render("static");
    expect(host.querySelectorAll("li h3")).toHaveLength(PRODUCT_FEATURES.length);
    expect(host.querySelector("button")).toBeNull();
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
    render("swipe");
    const pictures = host.querySelectorAll("li > [aria-hidden]");
    expect(pictures).toHaveLength(PRODUCT_FEATURES.length);
    for (const control of host.querySelectorAll("li button, li input, li [tabindex]")) {
      expect(control.closest("[inert]")).not.toBeNull();
    }
  });

  it("takes the other features out of reach in the focus layout", () => {
    render("focus");
    act(() => button("Your units").click());
    expect(host.querySelectorAll("li[inert]")).toHaveLength(PRODUCT_FEATURES.length - 1);
    act(() => button("Show all").click());
    expect(host.querySelectorAll("li[inert]")).toHaveLength(0);
  });
});
