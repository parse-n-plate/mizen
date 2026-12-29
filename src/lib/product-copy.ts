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
  heroHeading: "The free recipe app made for cooking",
  heroBody:
    "Save recipes from links, photos, or texts. Mizen turns them into a prep list and steps you can follow.",
  aboutHeading: "About Mizen",
  ctaHeading: "Try Mizen now",
  closingHeading: "So, what\u2019s for dinner?",
  ctaBody:
    "It\u2019s free, and there\u2019s nothing to sign up for. Recipes you add are saved in this browser.",
  ctaButton: "Try it now",
  madeBy: "Cooked with love by",
  storageNotice: "Recipes are saved only in this browser.",
  storageNoticeDetail: "Clearing site data deletes them.",
} as const;

/** One section each, in the order people do them. A heading that says enough has no body. */
export const STEPS_COPY: Record<"save" | "prep" | "cook", { heading: string }> = {
  save: {
    heading: "Save any recipe, cook it step by step",
  },
  prep: {
    heading: "A home for the recipes you cook",
  },
  cook: {
    heading: "Cook without losing your place",
  },
};

export const EXAMPLES_COPY = {
  heading: "Keep everything from tacos to banana bread",
} as const;

export const ABOUT_NOTE: CopySegment[][] = [
  [
    "Mizen started out as a way to fix our own frustration with online recipes. Finding one usually means scrolling through a long story, written mostly to fit in more ",
    { text: "pop-up ads", sticker: "pop-up-ad" },
    ".",
  ],
  [
    "So we made the app we wanted to cook with. We named it after ",
    {
      text: "mise en place",
      href: "https://en.wikipedia.org/wiki/Mise_en_place",
      sticker: "knife",
    },
    " and ",
    { text: "zen", href: "https://en.wikipedia.org/wiki/Zen" },
    ", which pretty much sums up how we want cooking at home to feel.",
  ],
  [
    "This is ",
    { text: "Negi Studio", href: NEGI_STUDIO_URL, sticker: "negi-studio" },
    "\u2019s first project, and our friends and family tested it along the way. It\u2019s free, and the code is ",
    { text: "public", href: MIZEN_REPO_URL },
    ", so you can host your own copy, as long as you ",
    { text: "don\u2019t use it to make money", href: MIZEN_LICENSE_URL },
    ".",
  ],
];

export const ABOUT_SIGNERS = [
  { text: "Gage", href: "https://gageminamoto.com/" },
  { text: "Michelle", href: "https://www.michellesunnyside.com/" },
] as const;

export const SIGNUPS_CLOSED_MESSAGE = "This copy of Mizen doesn\u2019t accept new signups.";
