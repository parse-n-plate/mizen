import "./homepage.css";
import type { CSSProperties, ReactNode } from "react";
import { Sticker, foodSrc, type Food } from "@/components/homepage/AppPictures";
import { ServePicture, SlicePicture } from "@/components/homepage/StepPictures";
import { RecipePills } from "@/components/RecipePills";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";
import { EXAMPLE_RECIPES, type ExampleRecipe } from "@/lib/example-recipes";
import { cn } from "@/lib/utils";

/** Recipe cards for the example recipes section. Each shape shows a different part of a recipe. */

const recipe = (title: string) => EXAMPLE_RECIPES.find((item) => item.title === title)!;

function Dish({ item }: { item: ExampleRecipe }) {
  return (
    <div className={cn("hd-rc__art", item.color)}>
      <Sticker src={foodSrc(item.food)} className="hd-rc__dish -rotate-6" />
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

type Prop = {
  icon?: BrandIconId;
  dish?: Food;
  x: number;
  y: number;
  h: number;
  turn: number;
};

export type RecipeScene = { ground: string; plate: boolean; props: Prop[] };

/** The three recipes with a full scene. Positions and heights are percentages of the picture. */
export const SCENES = {
  "Tomato Basil Pasta": {
    ground: "#5fb6fb",
    plate: true,
    props: [
      { icon: "tomato", x: 84, y: 82, h: 40, turn: 12 },
      { icon: "wooden-spoon", x: 14, y: 20, h: 52, turn: -20 },
    ],
  },
  "Banana Bread": {
    ground: "#ffcf45",
    plate: false,
    props: [
      { icon: "measuring-cup", x: 22, y: 28, h: 40, turn: -10 },
      { icon: "egg", x: 82, y: 26, h: 36, turn: 12 },
      { dish: "loaf", x: 50, y: 58, h: 66, turn: -5 },
      { icon: "whisk", x: 84, y: 76, h: 44, turn: 14 },
    ],
  },
  "Smoky Bean Stew": {
    ground: "#7fcb8f",
    plate: false,
    props: [
      { icon: "skillet-eggs", x: 47, y: 48, h: 76, turn: -4 },
      { icon: "tomato", x: 84, y: 80, h: 38, turn: 10 },
      { icon: "wooden-spoon", x: 15, y: 74, h: 46, turn: -14 },
    ],
  },
} satisfies Record<string, RecipeScene>;
type SceneTitle = keyof typeof SCENES;

export function SceneProps({ items }: { items: Prop[] }) {
  return items.map(({ icon, dish, x, y, h, turn }) => (
    <span
      key={icon ?? dish}
      className="hd-rc__prop"
      style={
        { left: `${x}%`, top: `${y}%`, height: `${h}%`, "--turn": `${turn}deg` } as CSSProperties
      }
    >
      <Sticker
        src={icon ? BRAND_ICONS_BY_ID[icon].src : foodSrc(dish!)}
        className="h-full w-auto"
      />
    </span>
  ));
}

/** Two rows tall: a full scene, then the time, servings and ingredients. */
function Tall({ title }: { title: SceneTitle }) {
  const item = recipe(title);
  const { ground, plate, props } = SCENES[title];
  return (
    <div className="hd-rc" data-kind="tall">
      <div className="hd-rc__art" style={{ background: ground }}>
        {plate && <ServePicture ground={ground} />}
        <SceneProps items={props} />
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
