import type { BrandIconId } from "@/lib/brand-icons";

export const ABOUT_SECTION_ID = "about";
export const ABOUT_HREF = `/about#${ABOUT_SECTION_ID}`;

/** Plain text, or a phrase that links out, has a sticker in front of it, or both. */
export type CopySegment = string | { text: string; href?: string; sticker?: BrandIconId };

export const NEGI_STUDIO_URL = "https://negi.studio/";
export const MIZEN_REPO_URL = "https://github.com/parse-n-plate/mizen";
export const MIZEN_SELF_HOST_GUIDE_URL = `${MIZEN_REPO_URL}#host-your-own-copy`;
export const MIZEN_LICENSE_URL = `${MIZEN_REPO_URL}/blob/main/LICENSE.md`;

export const PRODUCT_COPY = {
  heroHeading: "All your recipes, ready to cook",
  heroBody: "Save any recipe you find, for free. Prep the ingredients, then cook step by step.",
  aboutHeading: "About Mizen",
  ctaHeading: "Try Mizen now",
  ctaBody:
    "It\u2019s free, and there\u2019s nothing to sign up for. Recipes you add are saved in this browser.",
  ctaButton: "Try it now",
  madeBy: "Cooked with love by",
  storageNotice: "Recipes are saved only in this browser.",
  storageNoticeDetail: "Clearing site data deletes them.",
} as const;

/** One section each, in the order people do them. */
export const STEPS_COPY = {
  save: {
    heading: "Save anything",
    body: "Found it in a link, a message, or a cookbook? Paste it in or snap a photo.",
  },
  prep: {
    heading: "Prep everything first",
    body: "See every ingredient and how much you need. Check each one off as you set it out.",
  },
  cook: {
    heading: "Cook without losing your place",
    body: "Switch to Cook when you\u2019re ready, and follow the steps one at a time.",
  },
} as const;

export const EXAMPLES_COPY = {
  heading: "Weeknight dinners, Sunday baking",
  body: "Save what you like to cook. Mizen keeps the ingredients and the steps together.",
} as const;

export const ABOUT_NOTE: CopySegment[][] = [
  [
    "Mizen started to improve our frustrations with the online recipe experience, which has devolved into intentionally long reads to allow cooks to be bombarded with ",
    { text: "pop-up ads", sticker: "pop-up-ad" },
    ".",
  ],
  [
    "We set out to create a better cooking experience for home cooks. The name comes from ",
    {
      text: "mise en place",
      href: "https://en.wikipedia.org/wiki/Mise_en_place",
      sticker: "knife",
    },
    " and ",
    { text: "zen", href: "https://en.wikipedia.org/wiki/Zen" },
    ", which pretty much sums up how we wanted cooking at home to feel.",
  ],
  [
    "Mizen is ",
    { text: "Negi Studio", href: NEGI_STUDIO_URL, sticker: "negi-studio" },
    "\u2019s first project, built with help from friends and family who tested it along the way. It\u2019s free to use, and the code is ",
    { text: "public", href: MIZEN_REPO_URL },
    ", so you can also host your own copy, as long as you ",
    { text: "don\u2019t use it to make money", href: MIZEN_LICENSE_URL },
    ".",
  ],
];

export const ABOUT_SIGNERS = [
  { text: "Gage", href: "https://gageminamoto.com/" },
  { text: "Michelle", href: "https://www.michellesunnyside.com/" },
] as const;

export const SIGNUPS_CLOSED_MESSAGE = "This copy of Mizen doesn\u2019t accept new signups.";
