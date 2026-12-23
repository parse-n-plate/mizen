/** Layouts for the homepage's closing section, compared in HomepageLayoutDial. */
export type ClosingStickerLayout = "scattered" | "inline";

export type ClosingSectionConfig = {
  stickers: ClosingStickerLayout;
  /** Inline sticker artwork height, in em of the heading. */
  inlineSize: number;
  /** Vertical alignment of inline stickers, in em (negative sits lower). */
  inlineAlign: number;
  /** Space on each side of an inline sticker, in em. */
  inlineGap: number;
};

/** What production renders; the dial only exists in dev and preview builds. */
export const CLOSING_SECTION_DEFAULTS: ClosingSectionConfig = {
  stickers: "scattered",
  inlineSize: 1,
  inlineAlign: -0.3,
  inlineGap: 0.04,
};
