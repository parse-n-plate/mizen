export const SUNSET_NOTE_ID = "note";
export const SUNSET_NOTE_HREF = `/#${SUNSET_NOTE_ID}`;

export type SunsetNoteSegment = string | { text: string; href: string };

const NEGI_STUDIO_URL = "https://negi.studio/";
export const MIZEN_REPO_URL = "https://github.com/parse-n-plate/mizen";
export const MIZEN_SELF_HOST_GUIDE_URL = `${MIZEN_REPO_URL}#host-your-own-copy`;
export const MIZEN_LICENSE_URL = `${MIZEN_REPO_URL}/blob/main/LICENSE.md`;

export const SUNSET_NOTE: SunsetNoteSegment[][] = [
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
    "From prep to plate, we hope Mizen made cooking calm, organized, and playful! We couldn\u2019t have done it without the help of many friends and family who tested and contributed to the build, as well as Negi\u2019s first-ever project.",
  ],
  [
    "We\u2019ve stopped hosting Mizen, but the code is public, so anyone can run their own copy. Thank you to everyone who used it. ",
    { text: "Negi", href: NEGI_STUDIO_URL },
    " will keep building projects that help people keep doing what they love.",
  ],
  ["Keep cooking \u{1F9D1}\u{1F3FC}\u200D\u{1F373}!"],
];

export const SUNSET_NOTE_SIGNATURE: SunsetNoteSegment[] = [
  { text: "Gage", href: "https://gageminamoto.com/" },
  " & ",
  { text: "Michelle", href: "https://www.michellesunnyside.com/" },
];

export const SUNSET_COPY = {
  heading: "Host your own Mizen",
  whatHappensNowHeading: "Run your own copy",
  whatHappensNow: [
    ["We no longer host Mizen, so there are no new accounts on mizen.recipes."],
    [
      "The code is on ",
      { text: "GitHub", href: MIZEN_REPO_URL },
      ". Follow the ",
      { text: "setup guide", href: MIZEN_SELF_HOST_GUIDE_URL },
      " to run it with a free Supabase project and a Groq API key.",
    ],
    [
      "It\u2019s free for personal and other noncommercial use under the ",
      { text: "PolyForm Noncommercial License", href: MIZEN_LICENSE_URL },
      ".",
    ],
  ] satisfies SunsetNoteSegment[][],
  scrollCue: "Read Announcement",
  homepageSub: "One place for every recipe you find online. Clean ingredients, clear steps.",
  sidebarSummary: "Mizen\u2019s code is free to host for personal use.",
} as const;

export const SIGNUPS_CLOSED_MESSAGE = "This copy of Mizen doesn\u2019t accept new signups.";
