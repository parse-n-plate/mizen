// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { holdLightTheme, initThemeListener, setTheme, themeHeadScript } from "@/lib/theme";

const root = document.documentElement;
const isDark = () => root.classList.contains("dark");
let onSystemChange: () => void;

beforeEach(() => {
  localStorage.clear();
  root.className = "";
  window.matchMedia = (() => ({
    matches: true,
    addEventListener: (_: string, listener: () => void) => (onSystemChange = listener),
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => vi.unstubAllGlobals());

it("stays light while held, then puts the visitor's theme back", () => {
  setTheme("dark");
  expect(isDark()).toBe(true);
  const release = holdLightTheme();
  expect(isDark()).toBe(false);
  setTheme("system");
  initThemeListener();
  onSystemChange();
  expect(isDark()).toBe(false);
  release();
  expect(isDark()).toBe(true);
});

it.each([
  ["/", null, false],
  ["/about", "true", false],
  ["/homepage", "true", false],
  ["/", "true", true],
  ["/faq", null, true],
])("on first paint of %s with app seen %s, dark is %s", (path, seen, dark) => {
  history.replaceState(null, "", path);
  if (seen) localStorage.setItem("mizen:core-app-seen", seen);
  new Function(themeHeadScript)();
  expect(isDark()).toBe(dark);
});
