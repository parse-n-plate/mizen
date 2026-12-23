export const ABOUT_SECTION_ID = "about";
export const ABOUT_HREF = `/about#${ABOUT_SECTION_ID}`;

export type CopySegment = string | { text: string; href: string };

export const NEGI_STUDIO_URL = "https://negi.studio/";
export const MIZEN_REPO_URL = "https://github.com/parse-n-plate/mizen";
export const MIZEN_SELF_HOST_GUIDE_URL = `${MIZEN_REPO_URL}#host-your-own-copy`;
export const MIZEN_LICENSE_URL = `${MIZEN_REPO_URL}/blob/main/LICENSE.md`;

export type ProductFeature = {
  id:
    | "import"
    | "servings"
    | "units"
    | "check-off"
    | "prep-notes"
    | "free"
    | "copy-print"
    | "favorites"
    | "edit";
  title: string;
  body: string;
};

/** Shown three to a row on the product page, strongest first. */
export const PRODUCT_FEATURES: ProductFeature[] = [
  {
    id: "import",
    title: "Any link, text, or photo",
    body: "Paste a recipe link or its text, or snap a photo of a cookbook page.",
  },
  {
    id: "servings",
    title: "Scale the servings",
    body: "Cooking for two or ten? Change the servings and every amount follows.",
  },
  {
    id: "units",
    title: "Your units",
    body: "Switch between metric and imperial, and between \u00b0F and \u00b0C.",
  },
  {
    id: "check-off",
    title: "Check off as you go",
    body: "Tick off ingredients and prep steps so you never lose your place.",
  },
  {
    id: "prep-notes",
    title: "Prep notes",
    body: "See what to chop, soak, or preheat before you start cooking.",
  },
  {
    id: "free",
    title: "Free, no account",
    body: "Nothing to sign up for. Your recipes stay in this browser.",
  },
  {
    id: "copy-print",
    title: "Copy or print",
    body: "Take any recipe with you as plain text or on paper.",
  },
  {
    id: "favorites",
    title: "Favorites and search",
    body: "Heart the keepers and find any saved recipe with \u2318K.",
  },
  {
    id: "edit",
    title: "Edit as plain text",
    body: "Fix an amount or add a note in a simple text editor.",
  },
];

export const PRODUCT_COPY = {
  homepageSub: "One place for every recipe you find online. Clean ingredients, clear steps.",
  // "\n" marks a deliberate line break; headings render with whitespace-pre-line.
  previewHeading: "Ingredients and steps,\nnothing else.",
  featuresHeading: "Cook from the recipe,\nnot the blog post",
  aboutHeading: "About Mizen",
  photoHeading: "In a cookbook?\nSnap a photo.",
  photoBody:
    "Point your phone at a cookbook page or a handwritten recipe card. Mizen reads it and turns it into the same clean recipe.",
  ctaHeading: "Try Mizen now",
  ctaBody:
    "It\u2019s free, and there\u2019s nothing to sign up for. Recipes you add are saved in this browser.",
  ctaButton: "Try it now",
  madeBy: "Cooked with love by",
  storageNotice: "Recipes are saved in this browser only.",
  storageNoticeDetail: "Clearing site data removes them. Use Copy or Print to keep a recipe.",
} as const;

export const ABOUT_NOTE: CopySegment[][] = [
  [
    "Mizen started to improve our frustrations with the online recipe experience, which has devolved into intentionally long reads to allow cooks to be bombarded with pop-up ads.",
  ],
  [
    "We set out to create a better cooking experience for home cooks. The name comes from ",
    { text: "mise en place", href: "https://en.wikipedia.org/wiki/Mise_en_place" },
    " and ",
    { text: "zen", href: "https://en.wikipedia.org/wiki/Zen" },
    ", which pretty much sums up how we wanted cooking at home to feel.",
  ],
  [
    "Mizen is ",
    { text: "Negi Studio", href: NEGI_STUDIO_URL },
    "\u2019s first project, built with help from friends and family who tested it along the way. It\u2019s free to use, and the code is ",
    { text: "public", href: MIZEN_REPO_URL },
    ", so you can also host your own copy for noncommercial use under the ",
    { text: "PolyForm Noncommercial License", href: MIZEN_LICENSE_URL },
    ".",
  ],
];

export const ABOUT_SIGNATURE: CopySegment[] = [
  { text: "Gage", href: "https://gageminamoto.com/" },
  " & ",
  { text: "Michelle", href: "https://www.michellesunnyside.com/" },
];

export const SIGNUPS_CLOSED_MESSAGE = "This copy of Mizen doesn\u2019t accept new signups.";
