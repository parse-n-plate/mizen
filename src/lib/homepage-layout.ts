/** Layouts for the homepage's closing section, compared in HomepageLayoutDial. */
export type ClosingStickerLayout = "scattered" | "inline";

/** Sizing for one sticker set inline in the closing heading. All lengths in em. */
export type InlineStickerStyle = {
  /** Artwork height. */
  size: number;
  /** vertical-align; negative sits lower. */
  align: number;
  /** Space on each side. */
  gap: number;
  /** Tilt in degrees. */
  rotate: number;
};

export type ClosingSectionConfig = {
  stickers: ClosingStickerLayout;
  pan: InlineStickerStyle;
  tomato: InlineStickerStyle;
};

/** What production renders; the dial only exists in dev and preview builds. */
export const CLOSING_SECTION_DEFAULTS: ClosingSectionConfig = {
  stickers: "scattered",
  pan: { size: 1, align: -0.3, gap: 0.04, rotate: -8 },
  tomato: { size: 1, align: -0.3, gap: 0.04, rotate: 10 },
};
