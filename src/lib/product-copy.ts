export const ABOUT_SECTION_ID = "about";
export const ABOUT_HREF = `/about#${ABOUT_SECTION_ID}`;

export type CopySegment = string | { text: string; href: string };

export const NEGI_STUDIO_URL = "https://negi.studio/";
export const MIZEN_REPO_URL = "https://github.com/parse-n-plate/mizen";
export const MIZEN_SELF_HOST_GUIDE_URL = `${MIZEN_REPO_URL}#host-your-own-copy`;
export const MIZEN_LICENSE_URL = `${MIZEN_REPO_URL}/blob/main/LICENSE.md`;

export type ProductFeature = {
  id: "photo" | "servings" | "units" | "prep-notes" | "edit" | "link";
  title: string;
  body: string;
};

/** Shown three to a row on the product page, strongest first. */
export const PRODUCT_FEATURES: ProductFeature[] = [
  {
    id: "photo",
    title: "In a cookbook? Snap a photo.",
    body: "Point your phone at a printed page or a handwritten card. Mizen turns it into the same clean recipe.",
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
    id: "prep-notes",
    title: "Prep notes",
    body: "See what to chop, soak, or preheat before you start cooking.",
  },
  {
    id: "edit",
    title: "Make it your own",
    body: "Swap an ingredient, fix an amount, or add a note for next time.",
  },
  {
    id: "link",
    title: "Send a Mizen link",
    body: "One tap opens the whole recipe, ready to cook.",
  },
];

export const PRODUCT_COPY = {
  homepageSub: "A free home for every recipe you find online. Clean ingredients, clear steps.",
  // "\n" marks a deliberate line break; headings render with whitespace-pre-line.
  previewHeading: "Ingredients and steps,\nnothing else.",
  featuresHeading: "Cook from the recipe,\nnot the blog post",
  aboutHeading: "About Mizen",
  importHeading: "Any link, text,\nor photo",
  importBody:
    "Paste a recipe link or text, or add a photo. Mizen pulls out the ingredients and the steps.",
  ctaHeading: "Try Mizen now",
  ctaBody:
    "It\u2019s free, and there\u2019s nothing to sign up for. Recipes you add are saved in this browser.",
  ctaButton: "Try it now",
  madeBy: "Cooked with love by",
  storageNotice: "Recipes are saved only in this browser.",
  storageNoticeDetail: "Clearing site data deletes them.",
} as const;

/** Draft section: what Mizen is, who it is for, and why to use it. */
export const EXAMPLES_COPY = {
  heading: "Weeknight dinners, Sunday baking",
  body: "Whatever you\u2019re making, every recipe in Mizen is laid out the same way.",
  /** For the moving layouts, whose cards each show a different part of a recipe. */
  movingBody: "Save what you like to cook. Mizen keeps the ingredients and the steps together.",
} as const;

export const HOME_COOKS_COPY = {
  heading: "Made for people who cook at home",
  body: "Check off each ingredient as you set it out, then switch to Cook and follow the steps one at a time.",
} as const;

/**
 * Draft section for the MCP server, in terms of what it lets people do.
 * The server can search, read, add, and edit recipes; promise nothing beyond that.
 */
export const ASSISTANT_COPY = {
  heading: "Ask your recipes a question",
  body: "Connect Mizen to your AI chat, then type @mizen to bring your recipes into the conversation.",
  demo: {
    earlier: {
      ask: "Can I make the orzo soup ahead?",
      reply: "Yes. Keep the orzo separate until you reheat it, so it stays firm.",
    },
    ask: "I have dill but no parsley. Can you change the Lemon Salmon?",
    reply: "Dill is great with salmon. I swapped it in and saved your recipe.",
    result: {
      title: "Lemon Salmon",
      food: "salmon",
      amount: "1 handful",
      before: "parsley",
      after: "dill",
    },
  },
} as const;

/** Draft page flows: only the lines the sections above don't already have. */
export const FLOW_COPY = {
  scattered:
    "Recipes end up in links, messages, and cookbooks. Paste one in or snap a photo, and Mizen keeps them all together.",
  prep: {
    heading: "Everything set out before you start",
    body: "See every ingredient and how much you need. Check each one off as you set it out.",
  },
  cook: {
    heading: "One step at a time",
    body: "When you\u2019re ready, switch to Cook and follow the steps in order.",
  },
  yourWay: { heading: "Cook it your way" },
  steps: {
    save: {
      heading: "Save it",
      body: "Found it in a link, a message, or a cookbook? Paste it in or snap a photo.",
    },
    prep: {
      heading: "Prep it",
      body: "See every ingredient and how much you need. Check each one off as you set it out.",
    },
    cook: {
      heading: "Cook it",
      body: "Switch to Cook when you\u2019re ready, and follow the steps one at a time.",
    },
  },
  three: {
    heading: "From saved to served",
    save: { title: "Save it", body: "Paste a link or text, or snap a photo." },
    prep: { title: "Prep it", body: "Check off each ingredient as you set it out." },
    cook: { title: "Cook it", body: "Follow the steps one at a time." },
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

/** Draft about note: opens on what Mizen is, and keeps the license out of the story. */
export const ABOUT_LETTER: { lead: string; body: CopySegment[][]; finePrint: CopySegment[] } = {
  lead: "Mizen is a place to keep the recipes you like and cook from them.",
  body: [
    [
      "The name comes from ",
      { text: "mise en place", href: "https://en.wikipedia.org/wiki/Mise_en_place" },
      " and ",
      { text: "zen", href: "https://en.wikipedia.org/wiki/Zen" },
      ": everything set out before you start, and a calmer time in the kitchen.",
    ],
    [
      "It\u2019s ",
      { text: "Negi Studio", href: NEGI_STUDIO_URL },
      "\u2019s first project, built with help from friends and family who tested it along the way.",
    ],
  ],
  finePrint: [
    "Free to use. The code is ",
    { text: "public", href: MIZEN_REPO_URL },
    ", and you can host your own copy for noncommercial use under the ",
    { text: "PolyForm Noncommercial License", href: MIZEN_LICENSE_URL },
    ".",
  ],
};

export const ABOUT_SIGNATURE: CopySegment[] = [
  { text: "Gage", href: "https://gageminamoto.com/" },
  " & ",
  { text: "Michelle", href: "https://www.michellesunnyside.com/" },
];

export const SIGNUPS_CLOSED_MESSAGE = "This copy of Mizen doesn\u2019t accept new signups.";
