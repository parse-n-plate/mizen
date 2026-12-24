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
    | "print"
    | "favorites"
    | "copy";
  title: string;
  body: string;
};

/** Shown three to a row on the product page, strongest first. */
export const PRODUCT_FEATURES: ProductFeature[] = [
  {
    id: "import",
    title: "Any link, text, or photo",
    body: "Paste a recipe link or its text, or snap a photo of a printed page.",
  },
  {
    id: "servings",
    title: "Scale the servings",
    body: "Cooking for two or ten? Change the servings and every amount follows.",
  },
  {
    id: "units",
    title: "Measure your way",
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
    id: "print",
    title: "Print a clean page",
    body: "Put just the ingredients and steps on paper to keep by the stove.",
  },
  {
    id: "favorites",
    title: "Favorites and search",
    body: "Heart the keepers and find any saved recipe with \u2318K.",
  },
  {
    id: "copy",
    title: "Copy the whole recipe",
    body: "Paste it into a message, your notes, or an AI chat.",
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
    "Point your phone at a printed page or a handwritten recipe card. Mizen reads it and turns it into the same clean recipe.",
  ctaHeading: "Try Mizen now",
  ctaBody:
    "It\u2019s free, and there\u2019s nothing to sign up for. Recipes you add are saved in this browser.",
  ctaButton: "Try it now",
  madeBy: "Cooked with love by",
  storageNotice: "Recipes are saved only in this browser.",
  storageNoticeDetail: "Clearing site data deletes them.",
} as const;

/** Draft section: what Mizen is, who it is for, and why to use it. */
export const HOME_COOKS_COPY = {
  heading: "Made for people who cook at home",
  body: "Keep the recipes you love in one place, then take each one from the cutting board to the table.",
  moments: [
    {
      id: "keep",
      title: "Keep every recipe here",
      body: "Weeknight standbys and family favorites, all in one library.",
    },
    {
      id: "prep",
      title: "Prep first",
      body: "Open the Prep tab and check off each ingredient as you set it out.",
    },
    {
      id: "cook",
      title: "Then cook",
      body: "Switch to the Cook tab and follow the steps from first to last.",
    },
  ],
} as const;

export type HomeCooksMoment = (typeof HOME_COOKS_COPY.moments)[number];

/**
 * Draft section for the MCP server, in terms of what it lets people do.
 * The server can search, read, add, and edit recipes; promise nothing beyond that.
 */
export const ASSISTANT_COPY = {
  heading: "Ask your recipes a question",
  body: "Connect an AI assistant like Claude to your recipes. Ask what you can make tonight, have it save something new, or tell it what to change.",
  requirement: "For now, this works with a copy of Mizen you host yourself.",
  requirementLink: "How to host your own",
  demo: {
    saved: {
      ask: "Save the garlic rice we just made up.",
      reply: "Done. It\u2019s in your recipes.",
      recipe: { title: "Garlic Rice", time: "25 min", food: "garlic" },
    },
    ask: "I have chickpeas and a lemon. What can I make?",
    reply: "Two of your recipes use both. The salad is the quickest.",
    results: [
      { title: "Lemon Chickpea Salad", time: "15 min", food: "lemon" },
      { title: "Smoky Chickpea Stew", time: "40 min", food: "stew" },
    ],
  },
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
