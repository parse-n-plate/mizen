/**
 * Colors for the product homepage, shared by the page's own
 * backgrounds and by the mobile Safari edge-color system (the two fixed edge
 * strips, the html/body backgrounds, and the theme-color meta tag).
 *
 * The page paints its backgrounds from CSS variables built here
 * (`sunsetPaletteStyle`), and `computeSunsetEdgeColors` samples those same
 * layers at the top and bottom of the viewport. Change a color in one place
 * and both the page and Safari's toolbars follow.
 *
 * Technique: https://joshpuckett.me/seamless-mobile-safari
 */

import type { CSSProperties } from "react";
import { SHOWS_HOMEPAGE_CHECK } from "@/lib/theme";

export type Rgb = readonly [number, number, number];

export const SUNSET_PALETTE = {
  base: "#ffffff",
  skyMid: "#b2e3fe",
  // Deep enough at the bottom for the closing section's white text.
  skyEnd: "#2f8fe8",
} as const;

/** The hero's sky, top to bottom, as [color, share of its height]. Ends on the page's base. */
export const HERO_SKY = [
  ["#6dbbf8", 0],
  ["#a3d5fb", 0.3],
  ["#d3edff", 0.62],
  [SUNSET_PALETTE.base, 0.94],
] as const;

/** The closing sky: transparent → skyMid at 33% → skyEnd at the bottom. */
export const SKY_MID_STOP = 0.33;

function hexToRgb(hex: string): Rgb {
  const value = parseInt(hex.replace("#", ""), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex([r, g, b]: Rgb): string {
  return `#${[r, g, b]
    .map((channel) =>
      Math.round(Math.min(255, Math.max(0, channel)))
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

function over(base: Rgb, color: Rgb, alpha: number): Rgb {
  return [
    base[0] + (color[0] - base[0]) * alpha,
    base[1] + (color[1] - base[1]) * alpha,
    base[2] + (color[2] - base[2]) * alpha,
  ];
}

function heroGradient() {
  const stops = HERO_SKY.map(([color, stop]) => `${color} ${Math.round(stop * 100)}%`);
  return `linear-gradient(${stops.join(", ")})`;
}

/**
 * CSS variables for the sunset page root. The page's Tailwind classes read
 * these, so the visible backgrounds and the sampled edge colors share values.
 */
export const sunsetPaletteStyle = {
  "--sunset-base": SUNSET_PALETTE.base,
  "--sunset-sky": `linear-gradient(to bottom, transparent, ${SUNSET_PALETTE.skyMid} ${
    SKY_MID_STOP * 100
  }%, ${SUNSET_PALETTE.skyEnd})`,
  "--sunset-hero": heroGradient(),
} as CSSProperties;

/** An element box in viewport coordinates (as from getBoundingClientRect). */
export type Box = { top: number; height: number; width: number };

export type EdgeColorInput = {
  /** Visible viewport height (Safari's toolbar changes this as it collapses). */
  viewportHeight: number;
  /** The landing page root, used to keep samples on the page. */
  page: Box;
  /** The hero, whose sky fades into the page. */
  hero?: Box | null;
  /** The sky gradient layer behind the closing section. */
  sky?: Box | null;
  /** The sky layer's current opacity (it fades in on scroll). Defaults to 1. */
  skyOpacity?: number;
};

export type EdgeColors = { top: string; bottom: string };

function skyColorAt(y: number, sky: Box, base: Rgb): Rgb {
  if (sky.height <= 0 || y < sky.top) return base;
  const t = Math.min(1, (y - sky.top) / sky.height);
  const mid = hexToRgb(SUNSET_PALETTE.skyMid);
  if (t <= SKY_MID_STOP) return over(base, mid, t / SKY_MID_STOP);
  const end = hexToRgb(SUNSET_PALETTE.skyEnd);
  return over(mid, end, (t - SKY_MID_STOP) / (1 - SKY_MID_STOP));
}

function heroColorAt(y: number, hero: Box): Rgb {
  const stops = HERO_SKY;
  const t = (y - hero.top) / hero.height;
  const next = stops.findIndex(([, stop]) => stop > t);
  if (next === -1) return hexToRgb(stops[stops.length - 1][0]);
  const [from, start] = stops[Math.max(0, next - 1)];
  const [to, end] = stops[next];
  return over(hexToRgb(from), hexToRgb(to), (t - start) / (end - start));
}

function colorAt(y: number, input: EdgeColorInput): Rgb {
  const { hero } = input;
  if (hero && y >= hero.top && y < hero.top + hero.height) {
    return heroColorAt(y, hero);
  }
  const base = hexToRgb(SUNSET_PALETTE.base);
  if (!input.sky) return base;
  const opacity = Math.min(1, Math.max(0, input.skyOpacity ?? 1));
  return over(base, skyColorAt(y, input.sky, base), opacity);
}

/**
 * The page colors currently showing at the top and bottom edges of the
 * viewport. Samples are clamped to the page so rubber-band overscroll keeps
 * the nearest real color.
 */
export function computeSunsetEdgeColors(input: EdgeColorInput): EdgeColors {
  const pageTop = input.page.top;
  const pageBottom = input.page.top + input.page.height - 1;
  const clamp = (y: number) => Math.min(Math.max(y, pageTop), Math.max(pageTop, pageBottom));

  return {
    top: toHex(colorAt(clamp(0), input)),
    bottom: toHex(colorAt(clamp(input.viewportHeight - 1), input)),
  };
}

/** Red falls as the sky deepens: 255 on the white page, 178 at skyMid. This is halfway. */
const BLUE_BELOW_RED = 216;

/** Whether the page behind this height in the viewport reads as blue sky, not white. */
export function isOverSky(y: number, input: EdgeColorInput): boolean {
  return colorAt(y, input)[0] < BLUE_BELOW_RED;
}

/**
 * Edge colors for a typical phone at the top of the page, used before the
 * page has been measured (first paint), so Safari picks the right bar colors
 * as soon as it loads. The hook refines them once the page is on screen.
 */
function firstPaintColors(): EdgeColors {
  const width = 390;
  const height = 844;
  const page = { top: 0, height: height * 4, width };
  return computeSunsetEdgeColors({
    viewportHeight: height,
    page,
    hero: { top: 0, height: 916, width },
    sky: { top: page.height - 1380, height: 1380, width },
  });
}

export const SUNSET_FIRST_PAINT_COLORS = firstPaintColors();

/** Attribute on <html> that turns on the edge strips and edge backgrounds. */
export const SUNSET_EDGES_ATTRIBUTE = "data-sunset-edges";

/**
 * Inline <head> script. On `/homepage`, and on `/` for visitors who see the product page
 * (no Supabase session cookie, and this browser hasn't opened the app), it turns
 * the edge system on before first paint: edge strips visible,
 * html/body backgrounds, theme-color and viewport-fit=cover. Original meta
 * values are kept in `data-original-content` so leaving the page can restore
 * them. Signed-in visitors are untouched; if the session turns out to be
 * stale, the hook turns the system on once the sunset page mounts.
 */
export const sunsetEdgesHeadScript = `(function(){try{
if(location.pathname==="/about"||!(${SHOWS_HOMEPAGE_CHECK}))return;
var d=document.documentElement,c=${JSON.stringify(SUNSET_FIRST_PAINT_COLORS)};
d.setAttribute("${SUNSET_EDGES_ATTRIBUTE}","true");
d.style.setProperty("--edge-top-background",c.top);
d.style.setProperty("--edge-bottom-background",c.bottom);
var m=document.querySelectorAll('meta[name="theme-color"]');
for(var i=0;i<m.length;i++){if(m[i].dataset.originalContent==null)m[i].dataset.originalContent=m[i].content;m[i].content=c.top}
var v=document.querySelector('meta[name="viewport"]');
if(v&&v.content.indexOf("viewport-fit")<0){v.dataset.originalContent=v.content;v.content+=", viewport-fit=cover"}
}catch(e){}})()`;
