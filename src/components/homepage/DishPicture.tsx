import type { CSSProperties } from "react";
import { Sticker } from "@/components/homepage/AppPictures";
import { DISH_PICTURES } from "@/lib/dish-pictures";
import type { Dish } from "@/lib/example-recipes";
import { cn } from "@/lib/utils";

/** Where the stickers sit, in percentages of the picture. */
const INGREDIENT_SPOT = { left: "85%", top: "20%", width: "23%", height: "27%", "--turn": "12deg" };
const TOOL_SPOT = { left: "15%", top: "78%", width: "24%", height: "36%", "--turn": "-12deg" };

type DishArtProps = {
  food: Dish;
  /** Adds the white sticker edge, for grounds close to the dish's own colors. */
  outlined?: boolean;
  className?: string;
};

/** A finished dish, set straight on its ground. */
export function DishArt({ food, outlined, className }: DishArtProps) {
  if (outlined)
    return <Sticker src={DISH_PICTURES[food].dish} className={cn("drop-shadow-none", className)} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt=""
      src={DISH_PICTURES[food].dish}
      draggable={false}
      className={cn("max-w-none object-contain", className)}
    />
  );
}

/** The dish with an ingredient and a tool beside it as stickers. Fills its positioned parent. */
export function DishPicture({ food, outlined }: Omit<DishArtProps, "className">) {
  const { ingredient, tool } = DISH_PICTURES[food];
  return (
    <>
      <DishArt
        food={food}
        outlined={outlined}
        className="absolute left-1/2 top-1/2 h-[78%] w-[72%] -translate-x-1/2 -translate-y-1/2"
      />
      <span className="hd-rc__prop" style={INGREDIENT_SPOT as CSSProperties}>
        <Sticker src={ingredient} className="size-full" />
      </span>
      <span className="hd-rc__prop" style={TOOL_SPOT as CSSProperties}>
        <Sticker src={tool} className="size-full" />
      </span>
    </>
  );
}
