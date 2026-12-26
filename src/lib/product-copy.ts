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
    | "prep-notes"
    | "free"
    | "edit"
    | "share"
    | "favorites"
    | "link";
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
    id: "free",
    title: "Free, no account",
    body: "Nothing to sign up for. Your recipes stay in the browser.",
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
    id: "share",
    title: "Share it with friends",
    body: "Pick who gets tonight\u2019s dinner and send the recipe their way.",
  },
  {
    id: "favorites",
    title: "Favorites and search",
    body: "Heart the keepers and find any saved recipe with \u2318K.",
  },
  {
    id: "link",
    title: "Send a Mizen link",
    body: "One tap opens the whole recipe, ready to cook.",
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
      id: "prep",
      title: "Prep first",
      body: "Open the Prep tab and check off each ingredient as you set it out.",
    },
    {
      id: "cook",
      title: "Then cook",
      body: "Take your phone to the stove and follow the Cook tab, one step at a time.",
    },
    {
      id: "keep",
      title: "Keep every recipe here",
      body: "Weeknight standbys and family favorites, all in one library.",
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
  body: "Connect Mizen to your AI chat, then type @mizen to bring your recipes into the conversation.",
  uses: [
    {
      title: "Ask about a recipe",
      body: "Find out what you can make ahead, or what a step means.",
    },
    {
      title: "Cook with what you have",
      body: "Say what\u2019s in the fridge and have the recipe adjusted to match.",
    },
    {
      title: "Keep the changes",
      body: "The new version is saved in Mizen, not lost in a chat.",
    },
  ],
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
