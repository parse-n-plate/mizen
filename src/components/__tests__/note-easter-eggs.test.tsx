// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { KnifeSticker } from "@/components/KnifeSticker";
import { NegiSticker } from "@/components/NegiSticker";
import { PopUpAdSticker } from "@/components/PopUpAdSticker";
import { SPROUTS_VISIBLE_MS, growSprouts } from "@/lib/negi-sprouts";
import { ADS_VISIBLE_MS, placeAds } from "@/lib/pop-up-ads";

vi.hoisted(() => {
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

it("grows Negis on click, then clears them", async () => {
  act(() => root.render(<NegiSticker />));
  const sprouts = () => document.querySelectorAll("[data-negi-sprouts] > *");
  click(host.querySelector("button")!);
  expect(sprouts().length).toBeGreaterThan(3);
  await wait(SPROUTS_VISIBLE_MS + 1000);
  expect(sprouts()).toHaveLength(0);
});

it("chops the words, then puts the link back", async () => {
  act(() =>
    root.render(<KnifeSticker text="mise en place" href="https://example.com" linkClassName="" />)
  );
  const slices = () => host.querySelectorAll("[data-slice]");
  const link = host.querySelector("a")!;
  click(host.querySelector("button")!);
  expect(slices()).toHaveLength(5);
  // Screen readers and clicks still get one whole link.
  expect(host.querySelectorAll("a")).toHaveLength(1);
  expect([...slices()].every((slice) => slice.getAttribute("aria-hidden") === "true")).toBe(true);
  await wait(3000);
  expect(slices()).toHaveLength(0);
  expect(host.querySelector("a")).toBe(link);
  expect(link.parentElement!.className).toBe("");
});

it.each([320, 390, 1280, 2560])("spreads Negis across a %i px screen", (width) => {
  const sprouts = growSprouts(width);
  expect(sprouts[0].x).toBeLessThan(width * 0.25);
  expect(sprouts.at(-1)!.x).toBeGreaterThan(width * 0.75);
  expect(sprouts.at(-1)!.x).toBeLessThan(width);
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
