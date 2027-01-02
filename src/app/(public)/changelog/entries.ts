export type ChangelogEntry = {
  title: string;
  /** The day it went out, as YYYY-MM-DD. */
  date: string;
  /** Two or three plain sentences. This is all most people will read. */
  description: string;
  new?: string[];
  improved?: string[];
  fixed?: string[];
};

/**
 * Newest first. Write for people who cook with Mizen, and leave out internal work.
 * New, improved and fixed stay closed until someone opens “What changed”.
 */
export const changelogEntries: ChangelogEntry[] = [
  {
    title: "A smoother start",
    date: "2027-01-01",
    description:
      "If you’re new to Mizen, a short tour now shows you how to add your first recipe and find it again. We also fixed some early problems, like deleted recipes that kept showing up in search. Photos from your phone are more likely to import, too.",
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
    description:
      "Deleted the wrong recipe? You now have a few seconds to bring it back. We also made Mizen easier to use on a touchscreen or with just a keyboard, and your recipe list stays still while it loads.",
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
    description:
      "You can now open Mizen and start adding recipes without signing up. Everything you save stays in the browser you’re using.",
    new: [
      "Recipes, favorites, edits and prep progress are saved in your browser.",
      "You can import up to 10 recipes a day.",
    ],
  },
  {
    title: "Quicker search and prep",
    date: "2026-10-10",
    description:
      "Search opens faster, and you can start typing right away. Recipe pages also feel steadier: checking off ingredients is instant, and changing the servings no longer moves everything down.",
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
    description:
      "Some recipes need a head start, like butter to soften or dough to chill. Mizen now lists those jobs at the top so they don’t catch you out. You can also mark the recipes you love and find them together on Home.",
    new: [
      "Prep notes list what to do in advance, and you can check off each one.",
      "Tap the heart on a recipe to add it to your favorites.",
    ],
    improved: ["All your recipes and favorites are now together on Home."],
  },
  {
    title: "Swipe from prep to cook",
    date: "2026-08-24",
    description:
      "You can now swipe between getting ingredients ready and cooking. Anything you’ve checked off stays checked when you go back, and the cooking steps use the same units as your ingredients.",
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
    description:
      "Recipes don’t always come in perfectly, and sometimes you just want to make one your own. You can now change the title, ingredients and steps of any recipe you’ve saved.",
    new: [
      "Choose Edit from a recipe’s menu to change it as plain text.",
      "With an account, save the recipe you’re viewing using the Chrome extension.",
    ],
    improved: ["On phones, screens slide as you move between them."],
  },
  {
    title: "Search from anywhere",
    date: "2026-06-22",
    description:
      "You can now find a recipe, add a new one or jump to another page from one search box. It works from anywhere in Mizen, on your computer or your phone.",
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
