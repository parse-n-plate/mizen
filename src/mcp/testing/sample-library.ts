import type { ParsedRecipe } from "@/lib/types";

/**
 * A small library in the shape the Mizen app returns from `/api/recipes`, used to test moving an
 * existing library. The last entry is broken on purpose.
 */
const chickpeaStew: ParsedRecipe = {
  title: "Smoky Chickpea Stew",
  summary: "A one-pot weeknight stew.",
  servings: 4,
  prepTimeMinutes: 10,
  cookTimeMinutes: 30,
  ingredients: [
    {
      groupName: "Main",
      ingredients: [
        { amount: "3", units: "tbsp", ingredient: "olive oil" },
        { amount: "1", units: "", ingredient: "yellow onion", description: "diced" },
        {
          amount: "2",
          units: "cans",
          ingredient: "chickpeas",
          description: "drained",
          substitutions: ["white beans"],
        },
        { amount: "1", units: "tbsp", ingredient: "smoked paprika" },
        { amount: "to taste", units: "", ingredient: "salt" },
      ],
    },
  ],
  instructions: [
    {
      title: "Soften the onion",
      detail: "Heat the olive oil in a pot over medium heat and cook the onion for 8 minutes.",
      timeMinutes: 8,
      timers: [{ text: "8 minutes", seconds: 480 }],
    },
    {
      title: "Simmer",
      detail: "Add the chickpeas, paprika, and 2 cups of water. Simmer for 20 minutes.",
      timeMinutes: 20,
    },
    { title: "Season", detail: "Season with salt and serve." },
  ],
  sourceUrl: "https://example.com/smoky-chickpea-stew",
};

const lemonCake: ParsedRecipe = {
  title: "Lemon Olive Oil Cake",
  servings: 8,
  ingredients: [
    {
      groupName: "Cake",
      ingredients: [
        { amount: "1½", units: "cups", ingredient: "flour" },
        { amount: "½", units: "cup", ingredient: "olive oil" },
        { amount: "2", units: "", ingredient: "lemons", description: "zested and juiced" },
      ],
    },
    {
      groupName: "Glaze",
      ingredients: [{ amount: "1", units: "cup", ingredient: "powdered sugar" }],
    },
  ],
  instructions: [
    { title: "Mix", detail: "Whisk everything for the cake until smooth." },
    { title: "Bake", detail: "Bake at 350°F for 40 minutes." },
  ],
};

const pancakes = (note: string): ParsedRecipe => ({
  title: "Pancakes",
  summary: note,
  ingredients: [
    {
      groupName: "Main",
      ingredients: [
        { amount: "1", units: "cup", ingredient: "flour" },
        { amount: "1", units: "cup", ingredient: "milk" },
      ],
    },
  ],
  instructions: [{ title: "", detail: "Mix and fry in a hot pan." }],
});

export const SAMPLE_LIBRARY = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "smoky-chickpea-stew-a1b2c3d4",
    recipe: chickpeaStew,
    source_url: "https://example.com/smoky-chickpea-stew",
    created_at: "2026-03-01T18:00:00.000Z",
    updated_at: "2026-03-02T09:30:00.000Z",
    is_favorite: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    slug: "lemon-olive-oil-cake-e5f6a7b8",
    recipe: lemonCake,
    source_url: null,
    created_at: "2026-04-10T12:00:00.000Z",
    updated_at: "2026-04-10T12:00:00.000Z",
    is_favorite: false,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    slug: "pancakes-11112222",
    recipe: pancakes("Mom's version."),
    source_url: null,
    created_at: "2026-05-01T08:00:00.000Z",
    updated_at: "2026-05-01T08:00:00.000Z",
    is_favorite: false,
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    slug: "pancakes-33334444",
    recipe: pancakes("Fluffy diner style."),
    source_url: null,
    created_at: "2026-05-02T08:00:00.000Z",
    updated_at: "2026-05-02T08:00:00.000Z",
    is_favorite: false,
  },
  {
    id: "55555555-5555-4555-8555-555555555555",
    slug: "broken-99990000",
    recipe: { title: "", ingredients: [], instructions: [] },
    source_url: null,
    created_at: "2026-05-03T08:00:00.000Z",
    updated_at: "2026-05-03T08:00:00.000Z",
    is_favorite: false,
  },
];

export const SAMPLE_IDS = {
  stew: SAMPLE_LIBRARY[0].id,
  cake: SAMPLE_LIBRARY[1].id,
  pancakesA: SAMPLE_LIBRARY[2].id,
  pancakesB: SAMPLE_LIBRARY[3].id,
};
