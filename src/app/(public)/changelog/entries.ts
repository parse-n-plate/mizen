export type ChangelogEntry = {
  title: string;
  /** The day it went out, as YYYY-MM-DD. */
  date: string;
  description: string;
  new?: string[];
  improved?: string[];
  fixed?: string[];
};

/** Newest first. Write for people who cook with Mizen, and leave out internal work. */
export const changelogEntries: ChangelogEntry[] = [
  {
    title: "A smoother start",
    date: "2027-01-01",
    description: "A short tour for new cooks, and fixes for problems you could hit early on.",
    new: ["A five-step tour shows you around when you have no saved recipes."],
    improved: ["Large phone photos are resized before they’re sent, so more of them import."],
    fixed: [
      "Editing or deleting a recipe always changes the one you have open.",
      "Deleted recipes no longer show up in search.",
      "Checked ingredients no longer carry over to the next recipe.",
      "Long recipes print in full.",
    ],
  },
  {
    title: "Undo a deleted recipe",
    date: "2026-12-26",
    description: "Deleting is easier to take back, and Mizen works better by touch and keyboard.",
    new: ["After you delete a recipe, you have five seconds to undo it."],
    improved: [
      "Your recipe list no longer jumps while it loads.",
      "You can use the Add Recipe menu from the keyboard.",
      "Small buttons are easier to tap.",
    ],
    fixed: [
      "Text fields no longer zoom the page on iPhone and iPad.",
      "Deleting a recipe from your list no longer opens it first.",
    ],
  },
  {
    title: "No account needed",
    date: "2026-12-23",
    description: "Open Mizen and start adding recipes. There’s nothing to sign up for.",
    new: [
      "Recipes, favorites, edits and prep progress are saved in your browser.",
      "You can import up to 10 recipes a day.",
    ],
  },
  {
    title: "Quicker search and prep",
    date: "2026-10-10",
    description: "Search and recipe pages respond faster and stay in place while you use them.",
    new: ["An FAQ page answers common questions about Mizen."],
    improved: [
      "Search opens faster and is ready for you to type.",
      "Prep items respond as soon as you point at or check them.",
      "On a computer, changing servings no longer pushes the recipe down the page.",
    ],
    fixed: [
      "Prep progress loads for recipes you pasted as text.",
      "Your recipe list no longer scrolls sideways.",
    ],
  },
  {
    title: "Prep notes and favorites",
    date: "2026-09-08",
    description: "See what to do ahead of time, and keep the recipes you love close by.",
    new: [
      "Prep notes list what to do in advance, and you can check off each one.",
      "Tap the heart on a recipe to add it to your favorites.",
    ],
    improved: ["All your recipes and favorites are now together on Home."],
  },
  {
    title: "Swipe from prep to cook",
    date: "2026-08-24",
    description: "Move between the two halves of a recipe without losing your place.",
    new: ["Swipe left or right to switch between Prep and Cook."],
    improved: ["If a recipe can’t be imported, the message now tells you what to try next."],
    fixed: [
      "Cooking steps now follow your choice of metric or imperial.",
      "Checked items stay checked when you switch between Prep and Cook.",
      "Recipes pasted as text import again.",
    ],
  },
  {
    title: "Edit your recipes",
    date: "2026-07-31",
    description: "Change a recipe’s title, ingredients or steps after you save it.",
    new: [
      "Choose Edit from a recipe’s menu to change it as plain text.",
      "With an account, save the recipe you’re viewing using the Chrome extension.",
    ],
    improved: ["On phones, screens slide as you move between them."],
  },
  {
    title: "Search from anywhere",
    date: "2026-06-22",
    description: "Find a recipe, add one or jump to another page from a single search.",
    new: [
      "Press Command-K on a computer, or open Search on your phone.",
      "On phones, pick original, metric or imperial units from a menu.",
    ],
    improved: ["Cooking steps are numbered."],
  },
];

export const changeGroups = [
  { key: "new", label: "New" },
  { key: "improved", label: "Improved" },
  { key: "fixed", label: "Fixed" },
] as const;

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export function formatEntryDate(date: string) {
  return dateFormat.format(new Date(date));
}
