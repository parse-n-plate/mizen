import "./homepage.css";
import type { ReactNode } from "react";
import { DishArt, DishPicture } from "@/components/homepage/DishPicture";
import { SlicePicture } from "@/components/homepage/StepPictures";
import { RecipePills } from "@/components/RecipePills";
import { DISH_PICTURES } from "@/lib/dish-pictures";
import { EXAMPLE_RECIPES, type ExampleRecipe } from "@/lib/example-recipes";
import { cn } from "@/lib/utils";

/** Recipe cards for the example recipes section. Each shape shows a different part of a recipe. */

const recipe = (title: string) => EXAMPLE_RECIPES.find((item) => item.title === title)!;

function Dish({ item }: { item: ExampleRecipe }) {
  return (
    <div className={cn("hd-rc__art", item.color)}>
      <DishArt food={item.food} className="hd-rc__dish" />
    </div>
  );
}

function Ingredients({ item, count }: { item: ExampleRecipe; count: number }) {
  return (
    <div className="hd-rc__list">
      {item.ingredients.slice(0, count).map(({ name, amount }) => (
        <div key={name} className="hd-rc__row">
          <span>{name}</span>
          <span>{amount}</span>
        </div>
      ))}
    </div>
  );
}

/** The dish, its time and its servings. */
function Standard({ title }: { title: string }) {
  const item = recipe(title);
  return (
    <div className="hd-rc" data-kind="standard">
      <Dish item={item} />
      <div className="hd-rc__title">{title}</div>
      <RecipePills recipe={item} className="hd-rc__pills" />
    </div>
  );
}

/** Wide: the dish beside its first ingredients. */
function Wide({ title }: { title: string }) {
  const item = recipe(title);
  return (
    <div className="hd-rc" data-kind="wide">
      <Dish item={item} />
      <div className="hd-rc__side">
        <div className="hd-rc__title">{title}</div>
        <RecipePills recipe={item} className="hd-rc__pills" />
        <Ingredients item={item} count={3} />
      </div>
    </div>
  );
}

/** No picture: the shopping list on the dish's color. */
function List({ title }: { title: string }) {
  const item = recipe(title);
  return (
    <div className={cn("hd-rc", item.color)} data-kind="list">
      <div className="hd-rc__title">{title}</div>
      <Ingredients item={item} count={4} />
    </div>
  );
}

/** One direction, with its picture. */
function Step({ number, title, picture }: { number: number; title: string; picture: ReactNode }) {
  return (
    <div className="hd-rc" data-kind="step">
      <div className="hd-rc__art">{picture}</div>
      <div className="hd-rc__title">{title}</div>
      <div className="hd-rc__meta">Tomato Basil Pasta, step {number}</div>
    </div>
  );
}

/** Two rows tall: the dish with an ingredient and a tool, then the time, servings and ingredients. */
function Tall({ title }: { title: string }) {
  const item = recipe(title);
  return (
    <div className="hd-rc" data-kind="tall">
      <div className="hd-rc__art" style={{ background: DISH_PICTURES[item.food].ground }}>
        <DishPicture food={item.food} />
      </div>
      <div className="hd-rc__title">{title}</div>
      <RecipePills recipe={item} className="hd-rc__pills" />
      <Ingredients item={item} count={3} />
    </div>
  );
}

const Slice = () => <Step number={1} title="Slice the garlic" picture={<SlicePicture />} />;
/** Moving by one copy loops without a seam; the others keep very wide screens full. */
const COPIES = [0, 1, 2];

function Track({ seconds, children }: { seconds: number; children: ReactNode }) {
  return (
    <div className="hd-track" style={{ animationDuration: `var(--home-wall-time, ${seconds}s)` }}>
      {COPIES.map((copy) => (
        <div key={copy} className="hd-track__set">
          {children}
        </div>
      ))}
    </div>
  );
}

const Stack = ({ children }: { children: ReactNode }) => <div className="hd-stack">{children}</div>;

/**
 * Recipes drifting past, edge to edge, where some are as tall as both rows.
 * Decorative: the section's text says what they are.
 */
export function RecipeWall({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("hd-moving", className)}>
      <Track seconds={58}>
        <Tall title="Tomato Basil Pasta" />
        <Stack>
          <Standard title="Crispy Potato Tacos" />
          <List title="Chickpea Curry" />
        </Stack>
        <Tall title="Banana Bread" />
        <Stack>
          <Wide title="Lemon Salmon" />
          <Wide title="Chicken Pot Pie" />
        </Stack>
        <Tall title="Smoky Bean Stew" />
        <Stack>
          <Slice />
          <Standard title="Lemon Orzo Soup" />
        </Stack>
      </Track>
    </div>
  );
}
