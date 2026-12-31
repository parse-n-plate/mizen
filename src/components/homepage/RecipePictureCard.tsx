import type { CSSProperties } from "react";
import { Sticker } from "@/components/homepage/AppPictures";
import { ExampleRecipeDrawer } from "@/components/homepage/ExampleRecipeDrawer";
import { RecipePills } from "@/components/RecipePills";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";
import type { Dish, ExampleRecipe } from "@/lib/example-recipes";

const art = (name: string) => `/assets/dishes/${name}.svg`;
const tool = (id: BrandIconId) => BRAND_ICONS_BY_ID[id].src;

type Picture = {
  ground: string;
  /** The finished dish, set straight on the ground. */
  dish: string;
  /** Stickers beside it: one thing that goes in, and one tool. */
  ingredient: string;
  tool: string;
};

const PICTURES: Record<Dish, Picture> = {
  taco: { ground: "#ff9d7d", dish: art("tacos"), ingredient: art("lime"), tool: tool("knife") },
  soup: {
    ground: "#8fd3f4",
    dish: art("soup"),
    ingredient: art("carrot"),
    tool: tool("wooden-spoon"),
  },
  loaf: {
    ground: "#ffcf45",
    dish: art("banana-bread"),
    ingredient: art("banana"),
    tool: tool("whisk"),
  },
  curry: {
    ground: "#f9a9c3",
    dish: art("curry"),
    ingredient: art("garlic"),
    tool: tool("measuring-cup"),
  },
  salmon: {
    ground: "#74cdbd",
    dish: art("salmon"),
    ingredient: art("lemon"),
    tool: tool("egg-timer"),
  },
  pie: {
    ground: "#c6b5f5",
    dish: art("pot-pie"),
    ingredient: tool("egg"),
    tool: tool("rolling-pin"),
  },
  stew: {
    ground: "#7fcb8f",
    dish: art("stew"),
    ingredient: tool("tomato"),
    tool: tool("wooden-spoon"),
  },
  pasta: { ground: "#5fb6fb", dish: art("pasta"), ingredient: art("basil"), tool: tool("pan") },
};

/** Where the stickers sit, in percentages of the picture. */
const INGREDIENT_SPOT = { left: "85%", top: "20%", width: "23%", height: "27%", "--turn": "12deg" };
const TOOL_SPOT = { left: "15%", top: "78%", width: "24%", height: "36%", "--turn": "-12deg" };

const INGREDIENTS_SHOWN = 3;

/**
 * A picture above the first ingredients, for a row where each card tucks under the next. The last
 * 44px of its width is under the next card, so everything to read or look at stops short of it.
 */
export function RecipePictureCard({ recipe }: { recipe: ExampleRecipe }) {
  const { title, food, ingredients } = recipe;
  const { ground, dish, ingredient, tool: toolSrc } = PICTURES[food];
  return (
    <li className="h-[500px] w-[calc(var(--shown)+44px)] shrink-0 snap-start [--shown:min(320px,100vw-40px)] last:w-[var(--shown)] [&:not(:first-child)]:-ml-[44px]">
      <div className="hd-deck__card relative size-full overflow-hidden rounded-[22px] bg-white p-2 font-sans text-stone-900 shadow-[0_0_0_1px_rgb(14_62_110/0.08),-10px_0_24px_-12px_rgb(14_62_110/0.4)]">
        <div
          aria-hidden
          style={{ background: ground }}
          className="relative h-[260px] overflow-hidden rounded-[15px]"
        >
          <div className="absolute inset-y-0 left-0 w-[calc(var(--shown)-16px)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              src={dish}
              draggable={false}
              className="absolute left-1/2 top-1/2 h-[78%] w-[72%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_6px_10px_rgb(28_25_23/0.18)]"
            />
            <span className="hd-rc__prop" style={INGREDIENT_SPOT as CSSProperties}>
              <Sticker src={ingredient} className="size-full" />
            </span>
            <span className="hd-rc__prop" style={TOOL_SPOT as CSSProperties}>
              <Sticker src={toolSrc} className="size-full" />
            </span>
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
