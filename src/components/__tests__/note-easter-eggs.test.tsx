// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { KnifeSticker } from "@/components/KnifeSticker";
import { NEGI_VISIBLE_MS, NegiSticker } from "@/components/NegiSticker";
import { PopUpAdSticker } from "@/components/PopUpAdSticker";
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

it("pops up one big Negi, even when clicked twice", async () => {
  act(() => root.render(<NegiSticker />));
  const negis = () => document.querySelectorAll("[data-big-negi] > *");
  const button = host.querySelector("button")!;
  click(button);
  expect(negis()).toHaveLength(1);
  await wait(NEGI_VISIBLE_MS - 200);
  click(button);
  await wait(NEGI_VISIBLE_MS - 200);
  expect(negis()).toHaveLength(1);
  await wait(1200);
  expect(negis()).toHaveLength(0);
});

it("brings Negi in from the other side each time", async () => {
  act(() => root.render(<NegiSticker />));
  const sides: (string | undefined)[] = [];
  for (let i = 0; i < 3; i++) {
    click(host.querySelector("button")!);
    const negi = document.querySelector("[data-big-negi] > *")!;
    sides.push(negi.className.match(/-(left|right)-/)?.[1]);
    await wait(NEGI_VISIBLE_MS + 1000);
  }
  expect(sides).toEqual(["right", "left", "right"]);
});

it("chops the phrase into words, then puts the link back", async () => {
  act(() =>
    root.render(<KnifeSticker text="mise en place" href="https://example.com" linkClassName="" />)
  );
  const slices = () => host.querySelectorAll("[data-slice]");
  const link = host.querySelector("a")!;
  click(host.querySelector("button")!);
  expect([...slices()].map((slice) => slice.getAttribute("data-slice"))).toEqual([
    "mise",
    "en",
    "place",
  ]);
  expect(link.textContent).toBe("mise en place");
  // Screen readers and clicks still get one whole link.
  expect(host.querySelectorAll("a")).toHaveLength(1);
  expect([...slices()].every((slice) => slice.getAttribute("aria-hidden") === "true")).toBe(true);
  await wait(3000);
  expect(slices()).toHaveLength(0);
  expect(host.querySelector("a")).toBe(link);
  expect(link.parentElement!.className).toBe("");
});

it.each([
  [1280, 900],
  [390, 748],
  [1280, 6349],
])("keeps every ad on a %i by %i screen, near the click", (width, height) => {
  const clickY = height * 0.8;
  for (let run = 0; run < 50; run++) {
    const ads = placeAds({ width, height }, clickY);
    expect(new Set(ads.map((ad) => ad.text)).size).toBe(ads.length);
    expect(ads.filter((ad) => ad.big)).toHaveLength(Math.round(ads.length / 3));
    for (const ad of ads) {
      expect(ad.left).toBeGreaterThanOrEqual(0);
      expect(ad.left + ad.width).toBeLessThanOrEqual(width);
      expect(ad.top).toBeGreaterThanOrEqual(0);
      expect(ad.top).toBeLessThan(height);
      expect(Math.abs(ad.top - clickY)).toBeLessThanOrEqual(900);
    }
  }
});
