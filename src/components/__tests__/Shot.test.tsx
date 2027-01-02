// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Shot } from "@/components/homepage/AppPictures";

vi.hoisted(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

const BEATS = [100, 300] as const;
let host: HTMLDivElement;
let root: Root;
let scroll: (visible: boolean) => void;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private notify: (entries: unknown[]) => void) {}
      observe(target: Element) {
        scroll = (isIntersecting) => act(() => this.notify([{ target, isIntersecting }]));
      }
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const render = (loopTo?: number) =>
  act(() =>
    root.render(
      <Shot beats={BEATS} loopTo={loopTo}>
        {(step) => step}
      </Shot>
    )
  );
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

it("repeats from its loop step while on screen and waits while off it", () => {
  render(1);
  wait(1000);
  expect(host.textContent).toBe("0");
  scroll(true);
  wait(100);
  expect(host.textContent).toBe("1");
  wait(200);
  expect(host.textContent).toBe("2");
  wait(2600);
  expect(host.textContent).toBe("1");
  scroll(false);
  wait(5000);
  expect(host.textContent).toBe("1");
  scroll(true);
  wait(200);
  expect(host.textContent).toBe("2");
});

it("plays once without a loop step", () => {
  render();
  scroll(true);
  wait(100);
  wait(200);
  wait(10000);
  expect(host.textContent).toBe("2");
});
