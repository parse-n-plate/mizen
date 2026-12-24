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
    body: "Paste a recipe link or its text, or snap a photo of a printed page.",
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
  body: "Mizen turns any recipe you find into a clean page you can cook from. No life story, no pop-ups, and nothing to sign up for.",
  moments: [
    {
      title: "It\u2019s Tuesday and you\u2019re hungry",
      body: "Paste the link and skip straight to what to buy and what to do.",
      image: "/assets/brand-icons/skillet-eggs.png",
    },
    {
      title: "Two more people are coming",
      body: "Change the servings and every amount changes with it.",
      image: "/assets/brand-icons/measuring-cup.png",
    },
    {
      title: "It\u2019s on a card in the drawer",
      body: "Take a photo of a handwritten recipe and keep it with the rest.",
      image: "/assets/brand-icons/wooden-spoon.png",
    },
  ],
} as const;

/**
 * Draft section for the MCP server, in terms of what it lets people do.
 * The server can search, read, add, and edit recipes; promise nothing beyond that.
 */
export const ASSISTANT_COPY = {
  heading: "Ask your recipes a question",
  body: "Connect an AI assistant like Claude to your recipes. Ask what you can make tonight, have it save something new, or tell it what to change.",
  requirement: "For now, this works with a copy of Mizen you host yourself.",
  requirementLink: "How to host your own",
  examples: [
    {
      label: "Find dinner",
      ask: "I have chickpeas and a lemon. What can I make?",
      reply: "Two of your saved recipes use both:",
      lines: ["Lemon Chickpea Salad", "Smoky Chickpea Stew"],
    },
    {
      label: "Save a recipe",
      ask: "Save the garlic rice we just worked out.",
      reply: "Done. It\u2019s in your recipes:",
      lines: ["Garlic Rice", "4 ingredients, 3 steps"],
    },
    {
      label: "Change one",
      ask: "We used six cloves of garlic in the spaghetti. Update it.",
      reply: "Updated Tomato Garlic Spaghetti:",
      lines: ["Garlic: 4 cloves is now 6 cloves"],
    },
  ],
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
