// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PopUpAdSticker } from "@/components/PopUpAdSticker";
import { ADS_VISIBLE_MS, placeAds } from "@/lib/pop-up-ads";

vi.hoisted(() => {
  globalThis.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});
vi.mock("@/lib/sticker-art", async (original) => ({
  ...(await original<typeof import("@/lib/sticker-art")>()),
  requestStickerArt: () => {},
}));

let host: HTMLDivElement;
let root: Root;
const ads = () => [...document.querySelectorAll<HTMLElement>("[data-pop-up-ads] > *")];
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const click = (el: Element) =>
  act(() => void el.dispatchEvent(new MouseEvent("click", { bubbles: true })));

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  MotionGlobalConfig.skipAnimations = true;
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<PopUpAdSticker />));
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  MotionGlobalConfig.skipAnimations = false;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("shows ads on click, then clears them", async () => {
  expect(ads()).toHaveLength(0);
  click(host.querySelector("button")!);
  expect(ads()).toHaveLength(12);
  await wait(ADS_VISIBLE_MS - 100);
  expect(ads()).toHaveLength(12);
  await wait(1000);
  expect(ads()).toHaveLength(0);
});

it("closes one ad when it is clicked", async () => {
  click(host.querySelector("button")!);
  click(ads()[0]);
  await wait(500);
  expect(ads()).toHaveLength(11);
});

it.each([
  [1280, 900],
  [390, 748],
  [1280, 6349],
])("keeps every ad on a %i by %i screen, near the click", (width, height) => {
  const clickY = height * 0.8;
  for (let run = 0; run < 50; run++) {
    for (const ad of placeAds({ width, height }, clickY)) {
      expect(ad.left).toBeGreaterThanOrEqual(0);
      expect(ad.left + ad.width).toBeLessThanOrEqual(width);
      expect(ad.top).toBeGreaterThanOrEqual(0);
      expect(ad.top).toBeLessThan(height);
      expect(Math.abs(ad.top - clickY)).toBeLessThanOrEqual(900);
    }
  }
});
