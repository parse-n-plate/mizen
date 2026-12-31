import type { Food } from "@/components/homepage/AppPictures";

/** The dishes with their own artwork. */
export type Dish = Extract<
  Food,
  "taco" | "soup" | "loaf" | "curry" | "salmon" | "pie" | "stew" | "pasta"
>;
export type ExampleIngredient = { name: string; amount: string };

export type ExampleRecipe = {
  title: string;
  food: Dish;
  /** Behind the dish on its card. */
  color: string;
  minutes: number;
  servings: number;
  /** The first few, as the card shows them. */
  ingredients: ExampleIngredient[];
};

/** Invented for the homepage, so no card names a real site or author. */
export const EXAMPLE_RECIPES: ExampleRecipe[] = [
  {
    title: "Crispy Potato Tacos",
    food: "taco",
    color: "bg-[#fff1bf]",
    minutes: 40,
    servings: 4,
    ingredients: [
      { name: "Yukon gold potatoes", amount: "1 1/2 lb" },
      { name: "Corn tortillas", amount: "12" },
      { name: "Green cabbage", amount: "2 cups" },
      { name: "Lime", amount: "1" },
    ],
  },
  {
    title: "Lemon Orzo Soup",
    food: "soup",
    color: "bg-[#d9f0e4]",
    minutes: 35,
    servings: 6,
    ingredients: [
      { name: "Chicken stock", amount: "8 cups" },
      { name: "Orzo", amount: "1 cup" },
      { name: "Carrots", amount: "3" },
      { name: "Lemon", amount: "1" },
    ],
  },
  {
    title: "Banana Bread",
    food: "loaf",
    color: "bg-[#f7e3c8]",
    minutes: 70,
    servings: 10,
    ingredients: [
      { name: "Ripe bananas", amount: "3" },
      { name: "All-purpose flour", amount: "1 1/2 cups" },
      { name: "Brown sugar", amount: "3/4 cup" },
      { name: "Butter", amount: "1/2 cup" },
    ],
  },
  {
    title: "Chickpea Curry",
    food: "curry",
    color: "bg-[#dcefcf]",
    minutes: 30,
    servings: 4,
    ingredients: [
      { name: "Chickpeas", amount: "2 cans" },
      { name: "Coconut milk", amount: "1 can" },
      { name: "Baby spinach", amount: "4 cups" },
      { name: "Curry powder", amount: "2 tbsp" },
    ],
  },
  {
    title: "Lemon Salmon",
    food: "salmon",
    color: "bg-[#ffdcd0]",
    minutes: 20,
    servings: 4,
    ingredients: [
      { name: "Salmon", amount: "4 fillets" },
      { name: "Lemon", amount: "1" },
      { name: "Garlic", amount: "3 cloves" },
      { name: "Parsley", amount: "1 handful" },
    ],
  },
  {
    title: "Chicken Pot Pie",
    food: "pie",
    color: "bg-[#fbe0ea]",
    minutes: 75,
    servings: 6,
    ingredients: [
      { name: "Cooked chicken", amount: "3 cups" },
      { name: "Pie crusts", amount: "2" },
      { name: "Frozen peas", amount: "1 cup" },
      { name: "Whole milk", amount: "2/3 cup" },
    ],
  },
  {
    title: "Smoky Bean Stew",
    food: "stew",
    color: "bg-[#e6def7]",
    minutes: 45,
    servings: 6,
    ingredients: [
      { name: "White beans", amount: "3 cans" },
      { name: "Crushed tomatoes", amount: "1 can" },
      { name: "Kale", amount: "1 bunch" },
      { name: "Smoked paprika", amount: "2 tsp" },
    ],
  },
  {
    title: "Tomato Basil Pasta",
    food: "pasta",
    color: "bg-[#dbe8ff]",
    minutes: 25,
    servings: 4,
    ingredients: [
      { name: "Spaghetti", amount: "1 lb" },
      { name: "Cherry tomatoes", amount: "4 cups" },
      { name: "Garlic", amount: "4 cloves" },
      { name: "Fresh basil", amount: "1 cup" },
    ],
  },
];

/** "45 min", "1 hr 10 min" */
export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} hr`, rest && `${rest} min`].filter(Boolean).join(" ");
}
