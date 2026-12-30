import { describe, expect, it } from "vitest";
import { catalog } from "../../../illustrations/catalog.mjs";
import {
  UNKNOWN_INGREDIENT,
  findIngredientIcon,
  ingredientIcon,
  ingredientIconIds,
} from "../ingredient-icon";

/** Names as recipes write them, with the icon someone would expect. */
const EXPECTED: Record<string, string> = {
  "all-purpose flour": "flour",
  "large eggs, at room temperature": "whole-egg",
  "large egg yolk": "egg",
  "cloves garlic, minced": "garlic",
  "2 cloves of garlic": "garlic",
  "ground cloves": "ground-spice",
  "Salt and pepper": "salt-shaker",
  "freshly ground black pepper": "pepper-shaker",
  peppers: "bell-pepper",
  "red bell peppers, diced": "bell-pepper",
  "low-sodium chicken broth": "broth",
  "beef stock": "broth",
  "boneless, skinless chicken breasts": "chicken-breast",
  "bone-in chicken thighs": "drumstick",
  "soju, white wine, or red wine": "white-wine",
  "linguine or pasta of choice": "spaghetti",
  "neutral oil for frying": "vegetable-oil",
  "extra-virgin olive oil, plus more for drizzling": "olive-oil",
  "unsalted butter, softened": "butter",
  "peanut butter": "peanut-butter",
  "butter lettuce": "lettuce",
  "butternut squash": "butternut-squash",
  "half-and-half": "milk-carton",
  "feta cheese, crumbled": "feta",
  "goat cheese": "feta",
  "freshly grated Parmesan cheese": "parmesan",
  "shredded mozzarella": "mozzarella",
  "cream cheese": "cream-cheese",
  "sour cream": "yogurt",
  "heavy whipping cream": "cream",
  "full-fat coconut milk": "coconut-milk",
  "coconut oil": "vegetable-oil",
  "unsweetened cocoa powder": "cocoa",
  "chopped dark chocolate": "chocolate",
  "semi-sweet chocolate chips": "chocolate-chips",
  "baking soda": "baking-soda",
  "active dry yeast": "yeast",
  "pure vanilla extract": "vanilla",
  "light brown sugar, packed": "brown-sugar",
  "confectioners' sugar": "sugar",
  "corn starch": "sugar",
  "ripe bananas": "banana",
  "fresh strawberries": "strawberry",
  "lemon juice": "lemon",
  "zest of 1 lime": "lime",
  "crushed red pepper flakes": "paprika",
  "ground cinnamon": "ground-spice",
  "cinnamon sticks": "cinnamon",
  "garlic powder": "garlic-powder",
  "bay leaves": "bay-leaf",
  "chopped fresh cilantro": "cilantro",
  "ground coriander": "ground-spice",
  "dried oregano": "dried-herbs",
  "flat-leaf parsley leaves": "parsley",
  "sweet potatoes": "sweet-potato",
  "baby spinach leaves": "spinach",
  "sun-dried tomatoes in oil": "tomato",
  "can crushed tomatoes": "canned-tomatoes",
  "tomato paste": "tomato-paste",
  "canned black beans, rinsed": "black-beans",
  "green beans": "green-beans",
  chickpeas: "chickpeas",
  "red lentils": "lentils",
  "cooked white rice": "rice",
  "rice vinegar": "vinegar",
  "rice noodles": "noodle-nest",
  "egg noodles": "noodle-nest",
  "rolled oats": "oats",
  "panko breadcrumbs": "breadcrumbs",
  "cashew nuts": "cashews",
  "raw walnuts": "walnuts",
  "toasted sesame seeds": "sesame-seeds",
  "toasted sesame oil": "sesame-oil",
  "reduced sodium soy sauce": "soy-sauce",
  gochujang: "chili-paste",
  kimchi: "kimchi",
  "Dijon mustard": "mustard",
  "maple syrup": "maple-syrup",
  "lean ground turkey": "ground-meat",
  "thick-cut bacon": "bacon",
  "Italian sausage": "sausages",
  "skin-on salmon fillets": "salmon-fillet",
  "cod fillets": "white-fish",
  "large shrimp, peeled and deveined": "shrimp",
  "extra-firm tofu": "tofu",
  "corn tortillas": "tortilla",
  "hamburger buns": "bun",
  "jalapeño, seeded": "green-chili",
  "crème fraîche": "yogurt",
  "ice water": "water",
  "ice cream": "ice-cream",
  "leaves of kale": "kale",
  "mixed nuts": "almonds",
  leaves: "herb",
};

describe("ingredient icons", () => {
  it("only names icons that exist", () => {
    const ids = new Set((catalog as { id: string }[]).map(({ id }) => id));
    expect(ingredientIconIds.filter((id) => !ids.has(id))).toEqual([]);
  });

  it.each(Object.entries(EXPECTED))("%s is %s", (name, icon) => {
    expect(findIngredientIcon(name)).toBe(icon);
  });

  it("always has something to show", () => {
    for (const name of ["", "   ", "123", "food", "xyzzy", "constructor"]) {
      expect(findIngredientIcon(name)).toBeNull();
      expect(ingredientIcon(name)).toBe(UNKNOWN_INGREDIENT);
    }
  });
});
