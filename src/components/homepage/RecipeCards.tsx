"use client";

import "./homepage.css";
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { DishArt, DishPicture } from "@/components/homepage/DishPicture";
import { DriftTrack, RepeatContext } from "@/components/homepage/DriftTrack";
import type { CardLook } from "@/components/homepage/ExampleRecipesSection";
import { PatternGround } from "@/components/homepage/PatternGround";
import { SlicePicture } from "@/components/homepage/StepPictures";
import { RecipePills } from "@/components/RecipePills";
import { DISH_PICTURES } from "@/lib/dish-pictures";
import { EXAMPLE_RECIPES, type ExampleRecipe } from "@/lib/example-recipes";
import { RECIPE_PATTERNS } from "@/lib/recipe-patterns";
import { cn } from "@/lib/utils";

/** Recipe cards for the example recipes section. Each shape shows a different part of a recipe. */

const recipe = (title: string) => EXAMPLE_RECIPES.find((item) => item.title === title)!;

// Loaded once a card is hovered or opened, so most visitors never download it.
const loadDrawer = () => import("@/components/homepage/WallDrawer");
const WallDrawer = dynamic(loadDrawer);

type Opened = { recipe: ExampleRecipe; from: HTMLElement };
const OpenContext = createContext<(opened: Opened) => void>(() => {});

/** A card that opens its recipe. Its button stays put while the card lifts away from it. */
function Card({
  item,
  label = item.title,
  ...props
}: { item: ExampleRecipe; label?: string } & HTMLAttributes<HTMLDivElement>) {
  const open = useContext(OpenContext);
  const repeat = useContext(RepeatContext);
  return (
    <div className="hd-slot">
      <div aria-hidden {...props} />
      <button
        type="button"
        aria-label={`View ${label}`}
        tabIndex={repeat ? -1 : undefined}
        onPointerEnter={() => void loadDrawer().catch(() => {})}
        onClick={(event) => open({ recipe: item, from: event.currentTarget })}
      />
    </div>
  );
}

/** What the dishes sit on: a plain color, or the recipe's own pattern. */
const LookContext = createContext<CardLook>("picture");
const usePatterned = () => useContext(LookContext) === "pattern";

function Dish({ item }: { item: ExampleRecipe }) {
  const patterned = usePatterned();
  return (
    <div className={cn("hd-rc__art", !patterned && item.color)}>
      {patterned && <PatternGround food={item.food} />}
      <DishArt food={item.food} outlined={patterned} className="hd-rc__dish" />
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
    <Card item={item} className="hd-rc" data-kind="standard">
      <Dish item={item} />
      <div className="hd-rc__title">{title}</div>
      <RecipePills recipe={item} className="hd-rc__pills" />
    </Card>
  );
}

/** Wide: the dish beside its first ingredients. */
function Wide({ title }: { title: string }) {
  const item = recipe(title);
  return (
    <Card item={item} className="hd-rc" data-kind="wide">
      <Dish item={item} />
      <div className="hd-rc__side">
        <div className="hd-rc__title">{title}</div>
        <RecipePills recipe={item} className="hd-rc__pills" />
        <Ingredients item={item} count={3} />
      </div>
    </Card>
  );
}

/** No picture: the shopping list on the dish's color, or on a page over its pattern. */
function List({ title }: { title: string }) {
  const item = recipe(title);
  const patterned = usePatterned();
  return (
    <Card
      item={item}
      className={cn("hd-rc", !patterned && item.color)}
      style={patterned ? { color: RECIPE_PATTERNS[item.food].title ?? "#fff" } : undefined}
      data-kind="list"
      data-patterned={patterned || undefined}
    >
      {/* Stops short of the page's corner, where its color would show as a hairline. */}
      {patterned && (
        <PatternGround
          food={item.food}
          className="[clip-path:polygon(0_0,100%_0,100%_80px,50px_80px,50px_100%,0_100%)]"
        />
      )}
      <div className="hd-rc__title">{title}</div>
      <Ingredients item={item} count={4} />
    </Card>
  );
}

/** One of a recipe's directions, with its picture. */
function Step({
  of,
  number,
  title,
  picture,
}: {
  of: string;
  number: number;
  title: string;
  picture: ReactNode;
}) {
  return (
    <Card item={recipe(of)} label={`${title}, from ${of}`} className="hd-rc" data-kind="step">
      <div className="hd-rc__art">{picture}</div>
      <div className="hd-rc__title">{title}</div>
      <div className="hd-rc__meta">
        {of}, step {number}
      </div>
    </Card>
  );
}

/** Two rows tall: the dish with an ingredient and a tool, then the time, servings and ingredients. */
function Tall({ title }: { title: string }) {
  const item = recipe(title);
  const patterned = usePatterned();
  return (
    <Card item={item} className="hd-rc" data-kind="tall">
      <div
        className="hd-rc__art"
        style={patterned ? undefined : { background: DISH_PICTURES[item.food].ground }}
      >
        {patterned && <PatternGround food={item.food} />}
        <DishPicture food={item.food} outlined={patterned} />
      </div>
      <div className="hd-rc__title">{title}</div>
      <RecipePills recipe={item} className="hd-rc__pills" />
      <Ingredients item={item} count={3} />
    </Card>
  );
}

const Slice = () => (
  <Step of="Tomato Basil Pasta" number={1} title="Slice the garlic" picture={<SlicePicture />} />
);

const Stack = ({ children }: { children: ReactNode }) => <div className="hd-stack">{children}</div>;

/**
 * Recipes drifting past, edge to edge, where some are as tall as both rows.
 * Each opens in a drawer.
 */
export function RecipeWall({ look, className }: { look: CardLook; className?: string }) {
  // Kept after closing, so the recipe stays put while the drawer slides away.
  const [opened, setOpened] = useState<Opened>();
  const [open, setOpen] = useState(false);
  const show = useCallback((next: Opened) => {
    setOpened(next);
    setOpen(true);
  }, []);
  return (
    <LookContext value={look}>
      <OpenContext value={show}>
        <div role="group" aria-label="Example recipes" className={cn("hd-moving", className)}>
          <DriftTrack seconds={58} held={open}>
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
          </DriftTrack>
        </div>
      </OpenContext>
      {opened && (
        <WallDrawer
          recipe={opened.recipe}
          open={open}
          onOpenChange={setOpen}
          returnFocusTo={opened.from}
        />
      )}
    </LookContext>
  );
}
