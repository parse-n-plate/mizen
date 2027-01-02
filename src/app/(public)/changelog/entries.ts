import type { BrandIconId } from "@/lib/brand-icons";

export type ChangelogEntry = {
  /** The newest one should match the version in package.json. */
  version: string;
  /** The drawing above the title. Pick one that suits the release and isn’t used nearby. */
  icon: BrandIconId;
  title: string;
  /** The day it went out, as YYYY-MM-DD. */
  date: string;
  /** A few plain sentences. Announce new features here; it’s all most people will read. */
  description: string;
  fixes?: string[];
  improvements?: string[];
  mcp?: string[];
};

/**
 * One entry per release, newest first. New features raise the middle number, and releases with
 * only fixes raise the last one. Write for people who cook with Mizen, and leave out internal work.
 * Fixes, improvements and MCP changes stay closed until someone opens “What changed”.
 */
export const changelogEntries: ChangelogEntry[] = [
  {
    version: "0.14.0",
    icon: "egg",
    title: "A smoother start",
    date: "2027-01-01",
    description:
      "If you’re new to Mizen, a short tour now shows you how to add your first recipe and find it again. We also fixed some early problems, like deleted recipes that kept showing up in search. Photos from your phone are more likely to import, too.",
    fixes: [
      "Editing or deleting a recipe always changes the one you have open.",
      "Deleted recipes no longer show up in search.",
      "Checked ingredients no longer carry over to the next recipe.",
      "Long recipes print in full.",
    ],
    improvements: ["Large phone photos are resized before they’re sent, so more of them import."],
  },
  {
    version: "0.13.0",
    icon: "spatula",
    title: "Undo a deleted recipe",
    date: "2026-12-26",
    description:
      "Deleted the wrong recipe? You now have five seconds to bring it back. We also made Mizen easier to use on a touchscreen or with just a keyboard, and your recipe list stays still while it loads.",
    fixes: [
      "Text fields no longer zoom the page on iPhone and iPad.",
      "Deleting a recipe from your list no longer opens it first.",
    ],
    improvements: [
      "Your recipe list no longer jumps while it loads.",
      "You can use the Add Recipe menu from the keyboard.",
      "Small buttons are easier to tap.",
    ],
  },
  {
    version: "0.12.0",
    icon: "bread",
    title: "No account needed",
    date: "2026-12-23",
    description:
      "You can now open Mizen and start adding recipes without signing up. Everything you save stays in the browser you’re using, and you can import up to 10 recipes a day.",
    improvements: ["Favorites, edits and prep progress are saved in your browser too."],
  },
  {
    version: "0.11.0",
    icon: "knife",
    title: "Quicker search and prep",
    date: "2026-10-10",
    description:
      "Search opens faster, and you can start typing right away. Recipe pages also feel steadier: checking off ingredients is instant, and changing the servings no longer moves everything down.",
    fixes: [
      "Prep progress loads for recipes you pasted as text.",
      "Your recipe list no longer scrolls sideways.",
    ],
    improvements: [
      "Search opens faster and is ready for you to type.",
      "Prep items respond as soon as you point at or check them.",
      "On a computer, changing servings no longer pushes the recipe down the page.",
      "A new FAQ page answers common questions about Mizen.",
    ],
  },
  {
    version: "0.10.0",
    icon: "cutting-board",
    title: "Prep notes and favorites",
    date: "2026-09-08",
    description:
      "Some recipes need a head start, like butter to soften or dough to chill. Mizen now lists those jobs at the top so they don’t catch you out. You can also tap the heart on the recipes you love and find them together on Home.",
    improvements: [
      "You can check off prep notes as you go.",
      "All your recipes and favorites are now together on Home.",
    ],
  },
  {
    version: "0.9.0",
    icon: "pan",
    title: "Swipe from prep to cook",
    date: "2026-08-24",
    description:
      "You can now swipe left or right to switch between Prep and Cook. Anything you’ve checked off stays checked when you go back, and the cooking steps use the same units as your ingredients.",
    fixes: [
      "Cooking steps now follow your choice of metric or imperial.",
      "Checked items stay checked when you switch between Prep and Cook.",
      "Recipes pasted as text import again.",
    ],
    improvements: ["If a recipe can’t be imported, the message now tells you what to try next."],
  },
  {
    version: "0.8.0",
    icon: "salt-shaker",
    title: "Edit your recipes",
    date: "2026-07-31",
    description:
      "Recipes don’t always come in perfectly, and sometimes you just want to make one your own. You can now change the title, ingredients and steps of any recipe you’ve saved. Choose Edit from the recipe’s menu.",
    improvements: [
      "With an account, you can save the recipe you’re viewing using the Chrome extension.",
      "On phones, screens slide as you move between them.",
    ],
  },
  {
    version: "0.7.0",
    icon: "ramen",
    title: "Search from anywhere",
    date: "2026-06-22",
    description:
      "You can now find a recipe, add a new one or jump to another page from one search box. Press Command-K on a computer, or open Search on your phone.",
    improvements: [
      "On phones, you can pick original, metric or imperial units from a menu.",
      "Cooking steps are numbered.",
    ],
  },
  {
    version: "0.6.0",
    icon: "taco",
    title: "Easier on your phone",
    date: "2026-05-31",
    description:
      "Mizen now has a simpler bar along the bottom of your phone, with everything you need while cooking in one row. On a computer, you can jump between recent recipes from the title of the one you’re reading.",
    fixes: ["Button text stays readable in dark mode."],
    improvements: [
      "On phones, Prep, Cook, units and servings share one row at the bottom.",
      "Recipes you’ve saved show a heart in the recent recipes menu.",
      "A new guide shows you how to get started.",
    ],
  },
  {
    version: "0.5.0",
    icon: "pot",
    title: "Find your place faster",
    date: "2026-04-25",
    description:
      "A new sidebar keeps search, your cookbook and recent recipes within reach. Recipes now list the equipment you’ll need, and you can tap a step number to jump straight to where you’ll use it.",
    fixes: [
      "Recipes pasted as text are read more accurately.",
      "Tips no longer repeat themselves.",
    ],
    improvements: [
      "You can search within the ingredients and directions.",
      "Prep and Cook each remember how far you’d scrolled.",
    ],
  },
  {
    version: "0.4.0",
    icon: "cookie",
    title: "Copy a recipe anywhere",
    date: "2026-03-31",
    description:
      "You can now copy a whole recipe as plain text and paste it wherever you like. Cooking steps can show more than one photo, and Mizen opened to its first beta cooks.",
    improvements: [
      "Mizen can switch between light and dark along with your device.",
      "Signing in on a phone is easier, even with the keyboard open.",
      "On phones, servings open in a panel above the recipe’s buttons.",
    ],
  },
  {
    version: "0.3.0",
    icon: "measuring-cup",
    title: "Cook it your way",
    date: "2026-03-09",
    description:
      "Switch a recipe between metric and imperial, and start a timer right from a cooking step. You can also set your preferences once, like your usual units and number of servings, and Mizen will use them for every recipe.",
    fixes: [
      "Amounts like 1½ cups and 1–2 cloves are read correctly.",
      "Units no longer appear twice in an ingredient.",
      "Symbols like & show correctly in ingredients.",
    ],
    improvements: [
      "You can add a photo of a recipe from the search bar.",
      "You can choose to round ingredient amounts.",
    ],
  },
  {
    version: "0.2.0",
    icon: "book",
    title: "A cookbook of your own",
    date: "2026-02-28",
    description:
      "Save the recipes you like to your cookbook and come back to them any time. When you change the servings, the ingredient amounts change with them, and recipes now print on a clean page.",
    fixes: ["Opening a window no longer shifts the page behind it."],
    improvements: [
      "Each group of ingredients shows how much you’ve checked off.",
      "Short messages confirm when a recipe is saved or copied.",
    ],
  },
  {
    version: "0.1.0",
    icon: "tomato",
    title: "Hello, Mizen",
    date: "2026-02-07",
    description:
      "The first version of Mizen. Paste a link to a recipe, or upload a photo of one, and get just the ingredients and steps without the ads.",
    improvements: [
      "Change the servings and the ingredient amounts follow.",
      "Ingredients and steps sit side by side while you cook.",
    ],
  },
];

export const changeGroups = [
  { key: "fixes", label: "Fixes" },
  { key: "improvements", label: "Improvements" },
  { key: "mcp", label: "MCP" },
] as const;

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export function formatEntryDate(date: string) {
  return dateFormat.format(new Date(date));
}
