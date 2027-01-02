import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import {
  SAVED_STICKERS,
  STICKER_STROKE_RATIO,
  savedStickerArt,
  stickerArtKey,
} from "@/lib/sticker-art";

it("has a file for every saved sticker", () => {
  for (const [icon, ratio] of SAVED_STICKERS) {
    const file = savedStickerArt(stickerArtKey(BRAND_ICONS_BY_ID[icon].src, Number(`0.${ratio}`)));
    expect(file && existsSync(`public${file}`), `${icon}-${ratio}`).toBe(true);
  }
});

it("covers the stickers around the closing section", () => {
  for (const icon of [
    "book",
    "whisk",
    "knife",
    "egg",
    "pot",
    "tomato",
    "rolling-pin",
    "saucepan",
  ] as const) {
    const key = stickerArtKey(BRAND_ICONS_BY_ID[icon].src, STICKER_STROKE_RATIO);
    expect(savedStickerArt(key), icon).toBeDefined();
  }
});
