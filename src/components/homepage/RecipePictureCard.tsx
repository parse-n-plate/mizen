import { ExampleRecipeDrawer } from "@/components/homepage/ExampleRecipeDrawer";
import { SCENES, SceneProps, type RecipeScene } from "@/components/homepage/RecipeCards";
import { ServePicture } from "@/components/homepage/StepPictures";
import { RecipePills } from "@/components/RecipePills";
import type { Dish, ExampleRecipe } from "@/lib/example-recipes";

/** A scene for every recipe: the drifting wall's three, and five more for this row. */
const ALL_SCENES: Record<Dish, RecipeScene> = {
  pasta: SCENES["Tomato Basil Pasta"],
  loaf: SCENES["Banana Bread"],
  stew: SCENES["Smoky Bean Stew"],
  taco: {
    ground: "#ff9d7d",
    plate: false,
    props: [
      { icon: "cutting-board", x: 46, y: 50, h: 88, turn: -12 },
      { dish: "taco", x: 44, y: 54, h: 40, turn: -8 },
      { dish: "lemon", x: 83, y: 22, h: 30, turn: 14 },
      { icon: "knife", x: 85, y: 70, h: 50, turn: 8 },
    ],
  },
  soup: {
    ground: "#8fd3f4",
    plate: false,
    props: [
      { icon: "pot", x: 48, y: 50, h: 76, turn: -4 },
      { dish: "lemon", x: 84, y: 80, h: 30, turn: 12 },
      { icon: "wooden-spoon", x: 14, y: 74, h: 46, turn: -14 },
    ],
  },
  curry: {
    ground: "#f9a9c3",
    plate: false,
    props: [
      { icon: "saucepan", x: 48, y: 48, h: 74, turn: -4 },
      { dish: "parsley", x: 84, y: 78, h: 34, turn: 12 },
      { dish: "garlic", x: 15, y: 78, h: 34, turn: -12 },
    ],
  },
  salmon: {
    ground: "#74cdbd",
    plate: false,
    props: [
      { icon: "plate", x: 48, y: 54, h: 70, turn: -4 },
      { dish: "salmon", x: 48, y: 48, h: 46, turn: 8 },
      { dish: "lemon", x: 84, y: 22, h: 30, turn: 14 },
      { dish: "parsley", x: 14, y: 80, h: 30, turn: -12 },
    ],
  },
  pie: {
    ground: "#c6b5f5",
    plate: false,
    props: [
      { icon: "rolling-pin", x: 20, y: 28, h: 46, turn: -10 },
      { icon: "egg", x: 83, y: 24, h: 36, turn: 12 },
      { dish: "pie", x: 48, y: 60, h: 62, turn: -5 },
      { icon: "whisk", x: 85, y: 76, h: 44, turn: 14 },
    ],
  },
};

const INGREDIENTS_SHOWN = 3;

/**
 * The drifting wall's tall card, for a row where each card tucks under the next. The last
 * 44px of its width is under the next card, so everything to read or look at stops short of it.
 */
export function RecipePictureCard({ recipe }: { recipe: ExampleRecipe }) {
  const { title, food, ingredients } = recipe;
  const { ground, plate, props } = ALL_SCENES[food];
  return (
    <li className="h-[500px] w-[calc(var(--shown)+44px)] shrink-0 snap-start [--shown:min(320px,100vw-40px)] last:w-[var(--shown)] [&:not(:first-child)]:-ml-[44px]">
      <div className="hd-deck__card relative size-full overflow-hidden rounded-[22px] bg-white p-2 font-sans text-stone-900 shadow-[0_0_0_1px_rgb(14_62_110/0.08),-10px_0_24px_-12px_rgb(14_62_110/0.4)]">
        <div
          aria-hidden
          style={{ background: ground }}
          className="relative h-[260px] overflow-hidden rounded-[15px]"
        >
          <div className="hd-rc__scene absolute inset-y-0 left-0 w-[calc(var(--shown)-16px)]">
            {plate && <ServePicture ground={ground} />}
            <SceneProps items={props} />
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
