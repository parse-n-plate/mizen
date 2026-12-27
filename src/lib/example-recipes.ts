import type { Food } from "@/components/FeatureThumbnails";
import type { ParsedRecipe } from "@/lib/types";

/** The dishes with artwork and a pattern of their own. */
export type Dish = Extract<
  Food,
  "taco" | "soup" | "loaf" | "curry" | "salmon" | "pie" | "stew" | "pasta"
>;
type ExampleIngredient = { name: string; amount: string };
type ExampleStep = {
  title: string;
  /** One line, short enough for a card. */
  brief: string;
  /** The rest of the step, on the recipe page. */
  detail?: string;
  minutes?: number;
};

export type ExampleRecipe = {
  title: string;
  food: Dish;
  /** Behind the dish on its card. */
  color: string;
  minutes: number;
  /** How much of `minutes` is prep; the rest is cooking. */
  prepMinutes: number;
  servings: number;
  /** The first few, as the card shows them. */
  ingredients: ExampleIngredient[];
  /** The others, on the recipe page. */
  rest: ExampleIngredient[];
  steps: ExampleStep[];
};

/** Invented for the homepage, so no card names a real site or author. */
export const EXAMPLE_RECIPES: ExampleRecipe[] = [
  {
    title: "Crispy Potato Tacos",
    food: "taco",
    color: "bg-[#fff1bf]",
    minutes: 40,
    prepMinutes: 15,
    servings: 4,
    ingredients: [
      { name: "Yukon gold potatoes", amount: "1 1/2 lb" },
      { name: "Corn tortillas", amount: "12" },
      { name: "Green cabbage", amount: "2 cups" },
      { name: "Lime", amount: "1" },
    ],
    rest: [
      { name: "Shredded cheddar", amount: "1 cup" },
      { name: "Olive oil", amount: "3 tbsp" },
      { name: "Chili powder", amount: "2 tsp" },
      { name: "Sour cream", amount: "1/2 cup" },
      { name: "Salt", amount: "1 tsp" },
    ],
    steps: [
      {
        title: "Boil the potatoes",
        brief: "Simmer in salted water until tender.",
        detail: "Cut the potatoes into 1-inch pieces first. They are ready when a fork slides in.",
        minutes: 12,
      },
      {
        title: "Mash the filling",
        brief: "Mash with cheddar and chili powder.",
        detail: "Drain the potatoes well, then mash them with half the salt. Leave a few lumps.",
      },
      {
        title: "Crisp the tacos",
        brief: "Fold and fry until golden, 3 min a side.",
        detail:
          "Warm the tortillas so they bend, spread filling over half of each and fold. Fry in the olive oil in batches.",
        minutes: 12,
      },
      {
        title: "Dress the cabbage",
        brief: "Toss with lime juice and salt.",
        detail: "Shred the cabbage finely and use the rest of the salt.",
      },
      {
        title: "Fill and serve",
        brief: "Top with cabbage and sour cream.",
        detail: "Open each taco just enough to tuck the cabbage in. Serve right away.",
      },
    ],
  },
  {
    title: "Lemon Orzo Soup",
    food: "soup",
    color: "bg-[#d9f0e4]",
    minutes: 35,
    prepMinutes: 10,
    servings: 6,
    ingredients: [
      { name: "Chicken stock", amount: "8 cups" },
      { name: "Orzo", amount: "1 cup" },
      { name: "Carrots", amount: "3" },
      { name: "Lemon", amount: "1" },
    ],
    rest: [
      { name: "Olive oil", amount: "2 tbsp" },
      { name: "Yellow onion", amount: "1" },
      { name: "Celery", amount: "2 stalks" },
      { name: "Garlic", amount: "3 cloves" },
      { name: "Cooked chicken", amount: "2 cups" },
      { name: "Fresh dill", amount: "1/4 cup" },
    ],
    steps: [
      {
        title: "Soften the vegetables",
        brief: "Cook in olive oil until soft.",
        detail:
          "Dice the onion, carrots and celery, and cook them over medium heat with a pinch of salt. Stir in the chopped garlic for the last minute.",
        minutes: 8,
      },
      {
        title: "Add the stock",
        brief: "Pour it in and bring to a boil.",
        detail: "Scrape up anything stuck to the bottom of the pot.",
        minutes: 5,
      },
      {
        title: "Cook the orzo",
        brief: "Simmer until just tender.",
        detail: "Stir now and then so the orzo does not stick.",
        minutes: 9,
      },
      {
        title: "Finish with lemon",
        brief: "Stir in chicken, lemon and dill.",
        detail:
          "Shred the chicken and warm it through. Take the pot off the heat, then add the lemon juice. Taste for salt.",
        minutes: 3,
      },
    ],
  },
  {
    title: "Banana Bread",
    food: "loaf",
    color: "bg-[#f7e3c8]",
    minutes: 70,
    prepMinutes: 15,
    servings: 10,
    ingredients: [
      { name: "Ripe bananas", amount: "3" },
      { name: "All-purpose flour", amount: "1 1/2 cups" },
      { name: "Brown sugar", amount: "3/4 cup" },
      { name: "Butter", amount: "1/2 cup" },
    ],
    rest: [
      { name: "Eggs", amount: "2" },
      { name: "Baking soda", amount: "1 tsp" },
      { name: "Vanilla extract", amount: "1 tsp" },
      { name: "Salt", amount: "1/2 tsp" },
    ],
    steps: [
      {
        title: "Heat the oven",
        brief: "Set it to 350°F and line a loaf pan.",
        detail: "Use a 9 by 5 inch pan, with parchment hanging over the long sides.",
      },
      {
        title: "Mash the bananas",
        brief: "Mash until almost smooth.",
        detail: "Melt the butter and stir it into the bananas.",
      },
      {
        title: "Mix the batter",
        brief: "Whisk in the sugar, eggs and vanilla.",
        detail: "Fold in the flour, baking soda and salt. Stop as soon as no dry flour shows.",
      },
      {
        title: "Bake the loaf",
        brief: "Bake until a skewer comes out clean.",
        detail: "Cover the top with foil if it browns too quickly.",
        minutes: 55,
      },
      {
        title: "Let it cool",
        brief: "Rest in the pan, then lift it out.",
        detail: "Ten minutes in the pan is enough. Cool on a rack before slicing.",
      },
    ],
  },
  {
    title: "Chickpea Curry",
    food: "curry",
    color: "bg-[#dcefcf]",
    minutes: 30,
    prepMinutes: 10,
    servings: 4,
    ingredients: [
      { name: "Chickpeas", amount: "2 cans" },
      { name: "Coconut milk", amount: "1 can" },
      { name: "Baby spinach", amount: "4 cups" },
      { name: "Curry powder", amount: "2 tbsp" },
    ],
    rest: [
      { name: "Olive oil", amount: "2 tbsp" },
      { name: "Yellow onion", amount: "1" },
      { name: "Garlic", amount: "4 cloves" },
      { name: "Fresh ginger", amount: "1 tbsp" },
      { name: "Diced tomatoes", amount: "1 can" },
      { name: "Salt", amount: "1 tsp" },
    ],
    steps: [
      {
        title: "Cook the onion",
        brief: "Cook in olive oil until golden.",
        detail: "Dice the onion and use medium heat.",
        minutes: 6,
      },
      {
        title: "Toast the spices",
        brief: "Stir in garlic, ginger and curry powder.",
        detail: "Chop the garlic and grate the ginger. Keep stirring until it smells fragrant.",
        minutes: 1,
      },
      {
        title: "Simmer the curry",
        brief: "Add tomatoes, coconut milk, chickpeas.",
        detail: "Drain the chickpeas first. Add the salt and simmer gently until slightly thick.",
        minutes: 12,
      },
      {
        title: "Wilt the spinach",
        brief: "Stir it in until just soft.",
        detail: "Taste for salt and serve over rice.",
        minutes: 1,
      },
    ],
  },
  {
    title: "Lemon Salmon",
    food: "salmon",
    color: "bg-[#ffdcd0]",
    minutes: 20,
    prepMinutes: 5,
    servings: 4,
    ingredients: [
      { name: "Salmon", amount: "4 fillets" },
      { name: "Lemon", amount: "1" },
      { name: "Garlic", amount: "3 cloves" },
      { name: "Parsley", amount: "1 handful" },
    ],
    rest: [
      { name: "Olive oil", amount: "2 tbsp" },
      { name: "Salt", amount: "1/2 tsp" },
    ],
    steps: [
      {
        title: "Heat the oven",
        brief: "Set it to 400°F and line a tray.",
        detail: "Pat the salmon dry and lay it skin side down.",
      },
      {
        title: "Season the salmon",
        brief: "Spoon over garlic, oil and salt.",
        detail:
          "Chop the garlic finely and mix it with the olive oil and salt. Top with half the lemon, sliced.",
      },
      {
        title: "Roast the salmon",
        brief: "Roast until it flakes with a fork.",
        detail: "Thick fillets may need a few minutes more.",
        minutes: 12,
      },
      {
        title: "Finish with parsley",
        brief: "Squeeze over lemon and scatter.",
        detail: "Use the other half of the lemon and chop the parsley just before serving.",
      },
    ],
  },
  {
    title: "Chicken Pot Pie",
    food: "pie",
    color: "bg-[#fbe0ea]",
    minutes: 75,
    prepMinutes: 30,
    servings: 6,
    ingredients: [
      { name: "Cooked chicken", amount: "3 cups" },
      { name: "Pie crusts", amount: "2" },
      { name: "Frozen peas", amount: "1 cup" },
      { name: "Whole milk", amount: "2/3 cup" },
    ],
    rest: [
      { name: "Butter", amount: "1/3 cup" },
      { name: "Yellow onion", amount: "1" },
      { name: "Carrots", amount: "2" },
      { name: "All-purpose flour", amount: "1/3 cup" },
      { name: "Chicken stock", amount: "1 3/4 cups" },
      { name: "Salt", amount: "1 tsp" },
      { name: "Egg", amount: "1" },
    ],
    steps: [
      {
        title: "Soften the vegetables",
        brief: "Cook onion and carrot in the butter.",
        detail: "Dice both small so they cook through. Heat the oven to 425°F while they soften.",
        minutes: 8,
      },
      {
        title: "Make the sauce",
        brief: "Stir in flour, then stock and milk.",
        detail: "Add the liquid slowly, stirring, and simmer until thick. Season with the salt.",
        minutes: 5,
      },
      {
        title: "Fill the crust",
        brief: "Add chicken and peas, then spoon in.",
        detail: "Line a 9-inch pie dish with one crust before you add the filling.",
      },
      {
        title: "Top the pie",
        brief: "Cover, crimp the edge and cut vents.",
        detail: "Beat the egg and brush it over the second crust.",
      },
      {
        title: "Bake until golden",
        brief: "Bake until the filling bubbles.",
        detail: "Let the pie stand for 10 minutes before you cut it.",
        minutes: 32,
      },
    ],
  },
  {
    title: "Smoky Bean Stew",
    food: "stew",
    color: "bg-[#e6def7]",
    minutes: 45,
    prepMinutes: 10,
    servings: 6,
    ingredients: [
      { name: "White beans", amount: "3 cans" },
      { name: "Crushed tomatoes", amount: "1 can" },
      { name: "Kale", amount: "1 bunch" },
      { name: "Smoked paprika", amount: "2 tsp" },
    ],
    rest: [
      { name: "Olive oil", amount: "3 tbsp" },
      { name: "Yellow onion", amount: "1" },
      { name: "Garlic", amount: "4 cloves" },
      { name: "Vegetable stock", amount: "2 cups" },
      { name: "Salt", amount: "1 tsp" },
    ],
    steps: [
      {
        title: "Cook the onion",
        brief: "Cook in olive oil until soft.",
        detail: "Dice the onion. Add the chopped garlic for the last minute.",
        minutes: 8,
      },
      {
        title: "Bloom the paprika",
        brief: "Stir it in for 30 seconds.",
        detail: "Keep it moving, since paprika burns quickly.",
      },
      {
        title: "Simmer the stew",
        brief: "Add tomatoes, beans and stock.",
        detail: "Drain the beans first. Add the salt and simmer with the lid ajar.",
        minutes: 20,
      },
      {
        title: "Add the kale",
        brief: "Stir it in and cook until tender.",
        detail:
          "Strip out the stems and tear the leaves. Mash a few beans against the pot to thicken it.",
        minutes: 6,
      },
    ],
  },
  {
    title: "Tomato Basil Pasta",
    food: "pasta",
    color: "bg-[#dbe8ff]",
    minutes: 25,
    prepMinutes: 5,
    servings: 4,
    ingredients: [
      { name: "Spaghetti", amount: "1 lb" },
      { name: "Cherry tomatoes", amount: "4 cups" },
      { name: "Garlic", amount: "4 cloves" },
      { name: "Fresh basil", amount: "1 cup" },
    ],
    rest: [
      { name: "Olive oil", amount: "1/4 cup" },
      { name: "Parmesan", amount: "1/2 cup" },
      { name: "Salt", amount: "1 tsp" },
    ],
    steps: [
      {
        title: "Slice the garlic",
        brief: "Cut it thin so it cooks evenly.",
        detail: "Halve the tomatoes while you are at the board.",
      },
      {
        title: "Boil the spaghetti",
        brief: "Cook until just tender.",
        detail: "Salt the water well. Save a cup of it before you drain.",
        minutes: 9,
      },
      {
        title: "Burst the tomatoes",
        brief: "Cook with garlic and oil until saucy.",
        detail: "Use a wide pan over medium heat, and press the tomatoes with a spoon.",
        minutes: 8,
      },
      {
        title: "Toss it together",
        brief: "Add the pasta, basil and parmesan.",
        detail: "Loosen with a splash of the pasta water, and season with the salt.",
        minutes: 2,
      },
    ],
  },
];

/** "45 min", "1 hr 10 min" */
export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} hr`, rest && `${rest} min`].filter(Boolean).join(" ");
}

/** The whole recipe, in the shape the recipe page opens. */
export function toParsedRecipe(recipe: ExampleRecipe): ParsedRecipe {
  return {
    title: recipe.title,
    servings: recipe.servings,
    prepTimeMinutes: recipe.prepMinutes,
    cookTimeMinutes: recipe.minutes - recipe.prepMinutes,
    totalTimeMinutes: recipe.minutes,
    ingredients: [
      {
        groupName: "Ingredients",
        ingredients: [...recipe.ingredients, ...recipe.rest].map(({ name, amount }) => {
          const [, number, units] = amount.match(/^([\d\s/]+?)\s*([a-z].*)?$/i) ?? ["", amount, ""];
          return { amount: number, units: units ?? "", ingredient: name };
        }),
      },
    ],
    instructions: recipe.steps.map(({ title, brief, detail, minutes }) => ({
      title,
      detail: detail ? `${brief} ${detail}` : brief,
      ...(minutes && { timeMinutes: minutes }),
    })),
  };
}
