import type { BrandIconId } from "@/lib/brand-icons";

export type ChangelogEntry = {
  title: string;
  /** The day it went out, as YYYY-MM-DD. */
  date: string;
  /** A few plain sentences. Announce new features here; it’s all most people will read. */
  description: string;
  /** Three drawings that fit the update. Decoration only, shown on wide screens. */
  icons: [BrandIconId, BrandIconId, BrandIconId];
  fixes?: string[];
  improvements?: string[];
  mcp?: string[];
};

/**
 * Newest first. Write for people who cook with Mizen, and leave out internal work.
 * Fixes, improvements and MCP changes stay closed until someone opens “What changed”.
 */
export const changelogEntries: ChangelogEntry[] = [
  {
    title: "A smoother start",
    date: "2027-01-01",
    icons: ["book", "egg", "skillet-eggs"],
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
    title: "Undo a deleted recipe",
    date: "2026-12-26",
    icons: ["taco", "spatula", "bread"],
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
    title: "No account needed",
    date: "2026-12-23",
    icons: ["pot", "ramen", "dumplings"],
    description:
      "You can now open Mizen and start adding recipes without signing up. Everything you save stays in the browser you’re using, and you can import up to 10 recipes a day.",
    improvements: ["Favorites, edits and prep progress are saved in your browser too."],
  },
  {
    title: "Quicker search and prep",
    date: "2026-10-10",
    icons: ["measuring-cup", "knife", "egg-timer"],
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
    title: "Prep notes and favorites",
    date: "2026-09-08",
    icons: ["rolling-pin", "pie", "cookie"],
    description:
      "Some recipes need a head start, like butter to soften or dough to chill. Mizen now lists those jobs at the top so they don’t catch you out. You can also tap the heart on the recipes you love and find them together on Home.",
    improvements: [
      "You can check off prep notes as you go.",
      "All your recipes and favorites are now together on Home.",
    ],
  },
  {
    title: "Swipe from prep to cook",
    date: "2026-08-24",
    icons: ["cutting-board", "tomato", "pan"],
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
    title: "Edit your recipes",
    date: "2026-07-31",
    icons: ["salt-shaker", "wooden-spoon", "whisk"],
    description:
      "Recipes don’t always come in perfectly, and sometimes you just want to make one your own. You can now change the title, ingredients and steps of any recipe you’ve saved. Choose Edit from the recipe’s menu.",
    improvements: [
      "With an account, you can save the recipe you’re viewing using the Chrome extension.",
      "On phones, screens slide as you move between them.",
    ],
  },
  {
    title: "Search from anywhere",
    date: "2026-06-22",
    icons: ["greek-salad", "sushi", "pasta"],
    description:
      "You can now find a recipe, add a new one or jump to another page from one search box. Press Command-K on a computer, or open Search on your phone.",
    improvements: [
      "On phones, you can pick original, metric or imperial units from a menu.",
      "Cooking steps are numbered.",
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
