// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeatureExplorer } from "@/components/FeatureExplorer";
import { HOMEPAGE_DRAFT_DEFAULTS, type FeaturesLayout } from "@/lib/homepage-layout";
import { PRODUCT_FEATURES } from "@/lib/product-copy";

let host: HTMLDivElement;
let root: Root;

const render = (layout: FeaturesLayout) =>
  act(() => root.render(<FeatureExplorer layout={layout} />));
const button = (name: string) =>
  [...host.querySelectorAll("button")].find((element) => element.textContent?.startsWith(name))!;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }) as unknown
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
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
    act(() => (host.querySelector('[aria-label="More servings"]') as HTMLElement).click());
    expect(host.textContent).toContain("15 oz");
    act(() => button("Prep notes").click());
    expect(host.querySelectorAll('[aria-expanded="true"]')).toHaveLength(1);
  });

  it("takes the other features out of reach in the focus layout", () => {
    render("focus");
    act(() => button("Your units").click());
    expect(host.querySelectorAll("li[inert]")).toHaveLength(PRODUCT_FEATURES.length - 1);
    act(() => button("Show all").click());
    expect(host.querySelectorAll("li[inert]")).toHaveLength(0);
  });
});
