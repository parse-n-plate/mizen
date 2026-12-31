import { DishPicture } from "@/components/homepage/DishPicture";
import { ExampleRecipeDrawer } from "@/components/homepage/ExampleRecipeDrawer";
import { RecipePills } from "@/components/RecipePills";
import { DISH_PICTURES } from "@/lib/dish-pictures";
import type { ExampleRecipe } from "@/lib/example-recipes";

const INGREDIENTS_SHOWN = 3;

/**
 * A picture above the first ingredients, for a row where each card tucks under the next. The last
 * 44px of its width is under the next card, so everything to read or look at stops short of it.
 */
export function RecipePictureCard({ recipe }: { recipe: ExampleRecipe }) {
  const { title, food, ingredients } = recipe;
  return (
    <li className="h-[500px] w-[calc(var(--shown)+44px)] shrink-0 snap-start [--shown:min(320px,100vw-40px)] last:w-[var(--shown)] [&:not(:first-child)]:-ml-[44px]">
      <div className="hd-deck__card relative size-full overflow-hidden rounded-[22px] bg-white p-2 font-sans text-stone-900 shadow-[0_0_0_1px_rgb(14_62_110/0.08),-10px_0_24px_-12px_rgb(14_62_110/0.4)]">
        <div
          aria-hidden
          style={{ background: DISH_PICTURES[food].ground }}
          className="relative h-[260px] overflow-hidden rounded-[15px]"
        >
          <div className="absolute inset-y-0 left-0 w-[calc(var(--shown)-16px)]">
            <DishPicture food={food} />
          </div>
        </div>
        <div className="w-[calc(var(--shown)-16px)] px-2.5">
          <div className="mt-4 flex items-center justify-between gap-2">
            <h3 className="truncate font-serif text-[22px] font-bold leading-[1.3] tracking-[-0.015em] text-stone-900 max-[359px]:text-[19px]">
              {title}
            </h3>
            <ExampleRecipeDrawer
              recipe={recipe}
              className="bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-950"
            />
          </div>
          <RecipePills recipe={recipe} className="mt-2" />
          <ul className="mt-3.5 text-[15px]">
            {ingredients.slice(0, INGREDIENTS_SHOWN).map(({ name, amount }) => (
              <li
                key={name}
                className="flex h-10 items-center justify-between gap-3 border-t border-stone-900/8"
              >
                <span className="truncate">{name}</span>
                <span className="shrink-0 text-stone-500">{amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
