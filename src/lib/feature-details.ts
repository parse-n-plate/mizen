import type { ProductFeature } from "@/lib/product-copy";

/** Longer copy shown next to each feature's close-up. */
export const FEATURE_DETAILS: Record<ProductFeature["id"], string[]> = {
  photo: [
    "Take a photo or pick one you already have.",
    "Mizen reads print and handwriting, then lays it out like every other recipe.",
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
  edit: [
    "Swap an ingredient, correct an amount, or write down what you did differently.",
    "It is all plain text, so there are no forms to fill in.",
  ],
  link: [
    "The link opens a clean page with the ingredients and the steps.",
    "Paste it into a message, an email, or the family group chat.",
  ],
};
