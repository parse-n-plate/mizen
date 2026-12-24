import type { ProductFeature } from "@/lib/product-copy";

/** Longer copy shown next to each feature's close-up. */
export const FEATURE_DETAILS: Record<ProductFeature["id"], string[]> = {
  import: [
    "Paste the address of a recipe page and Mizen leaves the story and the ads behind.",
    "Got it in a message or an email? Paste the words instead.",
    "For cookbooks and recipe cards, take a photo or pick one you already have.",
  ],
  servings: [
    "Go up or down one serving at a time.",
    "Every amount in the ingredient list changes with it, so there is no math at the counter.",
  ],
  units: [
    "Read any recipe in the measurements your kitchen uses.",
    "Oven temperatures inside the steps change too.",
  ],
  "prep-notes": [
    "Mizen pulls out the jobs that need doing before the heat goes on.",
    "Anything that takes a while, like soaking or thawing, is easy to spot early.",
  ],
  free: [
    "Open Mizen and add a recipe. There is no sign-up form.",
    "Recipes are saved on the device you are using. Clearing this browser\u2019s site data deletes them.",
  ],
  edit: [
    "Swap an ingredient, correct an amount, or write down what you did differently.",
    "It is all plain text, so there are no forms to fill in.",
  ],
  share: [
    "Pick a recipe, choose who it is for, and send it.",
    "Good for the friend who always asks what was in that.",
  ],
  favorites: [
    "Heart the recipes you make again and again.",
    "Type a few letters to find any recipe you have saved.",
  ],
  link: [
    "The link opens a clean page with the ingredients and the steps.",
    "Paste it into a message, an email, or the family group chat.",
  ],
};
