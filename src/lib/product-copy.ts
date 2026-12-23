export const ABOUT_SECTION_ID = "about";
export const ABOUT_HREF = `/about#${ABOUT_SECTION_ID}`;

export type CopySegment = string | { text: string; href: string };

export const NEGI_STUDIO_URL = "https://negi.studio/";
export const MIZEN_REPO_URL = "https://github.com/parse-n-plate/mizen";
export const MIZEN_SELF_HOST_GUIDE_URL = `${MIZEN_REPO_URL}#host-your-own-copy`;
export const MIZEN_LICENSE_URL = `${MIZEN_REPO_URL}/blob/main/LICENSE.md`;

export type ProductFeature = {
  id: "import" | "clean" | "scale";
  title: string;
  body: string;
};

export const PRODUCT_FEATURES: ProductFeature[] = [
  {
    id: "import",
    title: "Any link or photo",
    body: "Paste a recipe link, or snap a photo of a cookbook page. Mizen pulls out the recipe for you.",
  },
  {
    id: "clean",
    title: "Just ingredients and steps",
    body: "Every recipe in the same clean format, without the ads, pop-ups, and long stories.",
  },
  {
    id: "scale",
    title: "Scaled and prepped",
    body: "Change the servings and the amounts follow. Prep notes call out what to do before you cook.",
  },
];

export const PRODUCT_COPY = {
  homepageSub: "One place for every recipe you find online. Clean ingredients, clear steps.",
  freeLine: "Free to use. No account needed.",
  // "\n" marks a deliberate line break; headings render with whitespace-pre-line.
  previewHeading: "Ingredients and steps,\nnothing else.",
  featuresHeading: "Cook from the recipe,\nnot the blog post",
  aboutHeading: "About Mizen",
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
