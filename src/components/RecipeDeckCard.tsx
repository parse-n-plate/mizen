import type { CSSProperties } from "react";
import { RecipeTabsBar, Sticker, foodSrc, type Food } from "@/components/FeatureThumbnails";
import { RecipePills } from "@/components/RecipePills";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import type { ExampleRecipe } from "@/lib/example-recipes";

const noop = () => {};

/** One tint of white over every color, so the patterns stay quiet behind the title. */
const INK = "rgb(255 255 255 / 0.13)";
const stripe = (angle: number, line: number, repeat: number) =>
  `repeating-linear-gradient(${angle}deg, ${INK} 0 ${line}px, transparent ${line}px ${repeat}px)`;
const dots = (size: number, radius: number): CSSProperties => ({
  backgroundImage: `radial-gradient(circle, ${INK} ${radius}px, transparent ${radius + 0.5}px), radial-gradient(circle, ${INK} ${radius}px, transparent ${radius + 0.5}px)`,
  backgroundSize: `${size}px ${size}px`,
  backgroundPosition: `0 0, ${size / 2}px ${size / 2}px`,
});

/** A color and a kitchen pattern per dish: tiles, tea towels, and a pie's lattice. */
const GROUNDS: Partial<Record<Food, CSSProperties>> = {
  taco: {
    backgroundColor: "#c2410c",
    backgroundImage: `repeating-conic-gradient(${INK} 0 25%, transparent 0 50%)`,
    backgroundSize: "44px 44px",
  },
  soup: {
    backgroundColor: "#14704c",
    backgroundImage: `${stripe(0, 18, 36)}, ${stripe(90, 18, 36)}`,
  },
  loaf: { backgroundColor: "#94570f", backgroundImage: stripe(90, 10, 24) },
  curry: { backgroundColor: "#55740c", ...dots(36, 6) },
  salmon: {
    backgroundColor: "#c93a35",
    backgroundImage: `radial-gradient(circle at 50% 0, transparent 17px, ${INK} 17.5px 20px, transparent 20.5px), radial-gradient(circle at 50% 0, transparent 17px, ${INK} 17.5px 20px, transparent 20.5px)`,
    backgroundSize: "40px 40px",
    backgroundPosition: "0 0, 20px 20px",
  },
  pie: {
    backgroundColor: "#b32a63",
    backgroundImage: `${stripe(45, 12, 34)}, ${stripe(-45, 12, 34)}`,
  },
  stew: { backgroundColor: "#6440b0", backgroundImage: stripe(0, 14, 28) },
  pasta: { backgroundColor: "#1c5fd0", backgroundImage: stripe(45, 5, 16) },
};

/**
 * A recipe page cropped onto its own patterned ground, for a row where each card
 * tucks under the next. Everything to read stays in the first 290px, clear of the overlap.
 */
export function RecipeDeckCard({ recipe }: { recipe: ExampleRecipe }) {
  const { title, food, ingredients, more } = recipe;
  return (
    <li
      style={GROUNDS[food]}
      className="relative h-[500px] w-[350px] shrink-0 snap-start overflow-hidden rounded-[20px] shadow-[-6px_0_16px_-6px_rgb(28_25_23/0.4)] last:w-[290px] [&:not(:first-child)]:-ml-[60px]"
    >
      <div className="flex h-[116px] w-[290px] items-center gap-3.5 pl-6 pr-3">
        <Sticker src={foodSrc(food)} className="size-[60px] shrink-0 -rotate-6" />
        <h3 className="text-balance font-serif text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-[#fff]">
          {title}
        </h3>
      </div>
      <div className="absolute -bottom-px left-6 right-0 top-[116px] rounded-tl-2xl bg-white pt-5 font-sans text-stone-900 dark:bg-stone-900 dark:text-stone-50">
        <RecipePills recipe={recipe} className="px-5" />
        <div aria-hidden>
          <RecipeTabsBar active="prep" className="mt-4 !px-2" />
        </div>
        <ul className="w-[266px] px-5 pt-1 text-[15px]">
          {ingredients.map(({ name, amount }) => (
            <li
              key={name}
              className="flex h-[50px] items-center gap-2.5 border-b border-stone-100 dark:border-stone-800"
            >
              <span aria-hidden inert className="flex">
                <IngredientCheckbox checked={false} onChange={noop} />
              </span>
              <span className="min-w-0 flex-1 truncate">{name}</span>
              <span className="shrink-0 text-stone-500 dark:text-stone-400">{amount}</span>
            </li>
          ))}
        </ul>
        <p className="px-5 pt-3.5 text-[15px] text-stone-500 dark:text-stone-400">
          and {more} more
        </p>
      </div>
    </li>
  );
}
