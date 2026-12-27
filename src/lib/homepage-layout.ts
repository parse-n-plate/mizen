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

/**
 * Layouts for the nine-feature section.
 * - board: one bordered board with a leading feature and eight smaller ones. The chosen layout.
 * - static: plain grid.
 * - expand: hover dims the rest, click opens a close-up under that row.
 * - focus: click fades the rest and a close-up takes their space.
 * - swipe: a side-scrolling row of close-up cards.
 * - more: phones get a short list that fades into a "Show more" button; larger screens stay static.
 */
export const FEATURES_LAYOUTS = ["board", "static", "expand", "focus", "swipe", "more"] as const;
export type FeaturesLayout = (typeof FEATURES_LAYOUTS)[number];

/**
 * Heroes to compare.
 * - current: the headline on its own.
 * - sky: the blue sky fading to white, with a recipe page dissolving into it.
 * - cook: sky, with the recipe going from its Prep tab to its Cook tab, a picture per step.
 * - devices: sky, with the recipe's prep list in a window and its steps on a phone.
 * - cards: sky, with three recipes as cards.
 * - books: sky, with three recipes as cookbooks.
 * - paste: the add bar, turning links into recipes.
 * - phones: three recipes in one layout, on the blue tile.
 */
export const HERO_DIRECTIONS = [
  "current",
  "sky",
  "cook",
  "devices",
  "cards",
  "books",
  "paste",
  "phones",
] as const;
export type HeroDirection = (typeof HERO_DIRECTIONS)[number];

/**
 * Layouts for the example recipes section.
 * - off: no section.
 * - carousel: a row to swipe through.
 * - grid: two rows of matching cards drifting left.
 * - rows: two rows of mixed cards moving in opposite directions.
 * - wall: mixed cards drifting left, some as tall as both rows.
 */
export const EXAMPLES_LAYOUTS = ["off", "carousel", "grid", "rows", "wall"] as const;
export type ExamplesLayout = (typeof EXAMPLES_LAYOUTS)[number];

/**
 * Page flows to compare. Every one but "current" sets its own hero and sections.
 * - current: the page as the other options set it.
 * - recipe: follows one recipe: save it, prep it, cook it, adjust it.
 * - keep: save recipes, keep them, cook them your way.
 * - short: three cards for saving, prepping and cooking, then the recipes.
 * - steps: short, with a section each for saving, prepping and cooking.
 */
export const HOMEPAGE_FLOWS = ["current", "recipe", "keep", "short", "steps"] as const;
export type HomepageFlow = (typeof HOMEPAGE_FLOWS)[number];
export const FLOW_HEROES: Record<Exclude<HomepageFlow, "current">, HeroDirection> = {
  recipe: "cards",
  keep: "cook",
  short: "cook",
  steps: "cook",
};

/**
 * About notes to compare.
 * - current: a centered heading over three even paragraphs.
 * - simple: no visible heading, in a narrower column with a full line between paragraphs.
 */
export const ABOUT_LAYOUTS = ["current", "simple"] as const;
export type AboutLayout = (typeof ABOUT_LAYOUTS)[number];

/**
 * Handwritten sign-offs for the simple about note, until the drawn signatures are in.
 * - pen: two people's everyday handwriting.
 * - formal: two looping signatures.
 * - note: both names in one casual hand.
 */
export const ABOUT_SIGNOFFS = ["pen", "formal", "note"] as const;
export type AboutSignoffStyle = (typeof ABOUT_SIGNOFFS)[number];

export type HomepageDraftConfig = {
  flow: HomepageFlow;
  hero: HeroDirection;
  features: FeaturesLayout;
  /** Who Mizen is for and why to use it. */
  homeCooks: boolean;
  /** Example recipes, between the sample recipe and the photo section. */
  examples: ExamplesLayout;
  /** Using recipes with an AI assistant. Needs the MCP server, which has not shipped yet. */
  assistant: boolean;
  /** The colored ground behind the app pictures. Off sets them straight on the page. */
  pictureBackgrounds: boolean;
  about: AboutLayout;
  signoff: AboutSignoffStyle;
};

export const HOMEPAGE_DRAFT_DEFAULTS: HomepageDraftConfig = {
  flow: "current",
  hero: "current",
  features: "board",
  homeCooks: false,
  examples: "off",
  assistant: false,
  pictureBackgrounds: true,
  about: "current",
  signoff: "pen",
};
