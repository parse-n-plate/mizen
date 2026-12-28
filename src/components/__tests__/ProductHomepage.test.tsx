// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ProductHomepage } from "@/components/ProductHomepage";
import { TooltipProvider } from "@/components/ui/tooltip";

vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});
vi.mock("next/navigation", () => ({ useRouter: () => ({ push() {} }) }));
vi.mock("next/font/google", () => {
  const font = () => ({ className: "", variable: "" });
  return { La_Belle_Aurore: font, Nothing_You_Could_Do: font };
});
vi.mock("@/lib/accounts", () => ({ accountsEnabled: false }));
vi.mock("@/hooks/useUser", () => ({ useUser: () => ({ user: null, loading: false }) }));

let host: HTMLDivElement;
let root: Root;
const observers = new Map<Element, (visible: boolean) => void>();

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
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private report: (entries: object[]) => void) {}
      observe(target: Element) {
        observers.set(target, (isIntersecting) =>
          this.report([{ target, isIntersecting, boundingClientRect: { bottom: 1 } }])
        );
      }
      unobserve() {}
      disconnect() {}
    }
  );
  MotionGlobalConfig.skipAnimations = true;
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  observers.clear();
  MotionGlobalConfig.skipAnimations = false;
  vi.unstubAllGlobals();
});

it("shows the corner button only while neither of the page's own is on screen", async () => {
  await act(async () =>
    root.render(
      <TooltipProvider>
        <ProductHomepage />
      </TooltipProvider>
    )
  );
  const corner = () => host.querySelectorAll("[data-corner-cta] a").length;
  const [hero, closing] = [...host.querySelectorAll("[data-page-cta]")];
  const report = (cta: Element, visible: boolean) =>
    act(async () => {
      observers.get(cta)!(visible);
      await new Promise((done) => setTimeout(done, 50));
    });

  expect(corner()).toBe(0);
  await report(closing, false);
  await report(hero, false);
  expect(corner()).toBe(1);
  await report(closing, true);
  expect(corner()).toBe(0);
  await report(closing, false);
  expect(corner()).toBe(1);
  await report(hero, true);
  expect(corner()).toBe(0);
});
