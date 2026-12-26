import "./heroes.css";
import type { CSSProperties, ReactNode } from "react";
import { Sticker, foodSrc } from "@/components/FeatureThumbnails";
import { BoilPicture, ServePicture, SlicePicture } from "@/components/heroes/StepPictures";
import { BRAND_ICONS_BY_ID, type BrandIconId } from "@/lib/brand-icons";
import { EXAMPLE_RECIPES, formatMinutes, type ExampleRecipe } from "@/lib/example-recipes";
import { cn } from "@/lib/utils";

/** Recipe cards for the heroes and the example recipes section. Each shape shows a different part of a recipe. */

const recipe = (title: string) => EXAMPLE_RECIPES.find((item) => item.title === title)!;

function Dish({ item }: { item: ExampleRecipe }) {
  return (
    <div className={cn("hd-rc__art", item.color)}>
      <Sticker src={foodSrc(item.food)} className="hd-rc__dish -rotate-6" />
    </div>
  );
}

function Meta({ item }: { item: ExampleRecipe }) {
  return (
    <div className="hd-rc__meta">
      {formatMinutes(item.minutes)}, serves {item.servings}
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
      <Meta item={item} />
    </div>
  );
}

/** Narrow: the dish and its name. */
function Narrow({ title }: { title: string }) {
  return (
    <div className="hd-rc" data-kind="narrow">
      <Dish item={recipe(title)} />
      <div className="hd-rc__title">{title}</div>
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
        <Meta item={item} />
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
  dish?: ExampleRecipe["food"];
  x: number;
  y: number;
  h: number;
  turn: number;
};

/** The three recipes with a full scene. Positions and heights are percentages of the picture. */
const SCENES = {
  "Tomato Basil Pasta": {
    ground: "#5fb6fb",
    cover: "#f4502f",
    ink: "#fff6e6",
    plate: true,
    props: [
      { icon: "tomato", x: 84, y: 82, h: 40, turn: 12 },
      { icon: "wooden-spoon", x: 14, y: 20, h: 52, turn: -20 },
    ],
  },
  "Banana Bread": {
    ground: "#ffcf45",
    cover: "#ffcf45",
    ink: "#3b2208",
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
    cover: "#23804a",
    ink: "#fff6e6",
    plate: false,
    props: [
      { icon: "skillet-eggs", x: 47, y: 48, h: 76, turn: -4 },
      { icon: "tomato", x: 84, y: 80, h: 38, turn: 10 },
      { icon: "wooden-spoon", x: 15, y: 74, h: 46, turn: -14 },
    ],
  },
} satisfies Record<
  string,
  { ground: string; cover: string; ink: string; plate: boolean; props: Prop[] }
>;
type SceneTitle = keyof typeof SCENES;

function SceneProps({ items }: { items: Prop[] }) {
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
      <Meta item={item} />
      <Ingredients item={item} count={3} />
    </div>
  );
}

/** A plain cookbook: a color, a title and one dish. */
function Book({ title }: { title: SceneTitle }) {
  const { cover, ink, plate } = SCENES[title];
  return (
    <div className="hd-book">
      <div className="hd-book__pages" />
      <div className="hd-book__cover" style={{ background: cover, color: ink }}>
        <div className="hd-book__title">{title}</div>
        <div className="hd-book__art">
          {plate ? (
            <ServePicture ground="none" />
          ) : (
            <Sticker
              src={
                title === "Banana Bread" ? foodSrc("loaf") : BRAND_ICONS_BY_ID["skillet-eggs"].src
              }
              className="hd-book__dish -rotate-6"
            />
          )}
        </div>
      </div>
    </div>
  );
}

/** Left, middle, right. The middle one sits in front. */
const THREE: SceneTitle[] = ["Tomato Basil Pasta", "Banana Bread", "Smoky Bean Stew"];

/** Three recipes, held up as cards or as cookbooks. */
export function ThreeRecipes({ as }: { as: "cards" | "books" }) {
  return (
    <div className="hd-three" data-as={as}>
      {THREE.map((title) => (
        <div key={title} className="hd-three__item">
          {as === "cards" ? <Tall title={title} /> : <Book title={title} />}
        </div>
      ))}
    </div>
  );
}

const Slice = () => <Step number={1} title="Slice the garlic" picture={<SlicePicture />} />;
const Boil = () => <Step number={2} title="Boil the spaghetti" picture={<BoilPicture />} />;

/** Moving by one copy loops without a seam; the others keep very wide screens full. */
const COPIES = [0, 1, 2];

function Track({
  seconds,
  reverse,
  children,
}: {
  seconds: number;
  reverse?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className="hd-track"
      style={{
        animationDuration: `${seconds}s`,
        animationDirection: reverse ? "reverse" : undefined,
      }}
    >
      {COPIES.map((copy) => (
        <div key={copy} className="hd-track__set">
          {children}
        </div>
      ))}
    </div>
  );
}

/** Two rows of matching cards, both moving left. */
function DriftingGrid() {
  const half = EXAMPLE_RECIPES.length / 2;
  // The second row starts halfway through the list, so a recipe never sits above itself.
  const second = [...EXAMPLE_RECIPES.slice(half), ...EXAMPLE_RECIPES.slice(0, half)];
  return (
    <div className="hd-lanes">
      {[EXAMPLE_RECIPES, second].map((row, index) => (
        <Track key={index} seconds={64}>
          {row.map(({ title }) => (
            <Standard key={title} title={title} />
          ))}
        </Track>
      ))}
    </div>
  );
}

/** Two rows passing each other: the top one moves left, the bottom one right. */
function OppositeRows() {
  return (
    <div className="hd-lanes">
      <Track seconds={44}>
        <Standard title="Crispy Potato Tacos" />
        <Wide title="Lemon Salmon" />
        <Narrow title="Banana Bread" />
        <List title="Chickpea Curry" />
        <Slice />
      </Track>
      <Track seconds={44} reverse>
        <Wide title="Lemon Orzo Soup" />
        <Boil />
        <List title="Smoky Bean Stew" />
        <Standard title="Tomato Basil Pasta" />
        <Narrow title="Chicken Pot Pie" />
      </Track>
    </div>
  );
}

const Stack = ({ children }: { children: ReactNode }) => <div className="hd-stack">{children}</div>;

/** One wall moving left, where some recipes are as tall as both rows. */
function MixedWall() {
  return (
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
  );
}

const MOVING = { grid: DriftingGrid, rows: OppositeRows, wall: MixedWall };
export type MovingLayout = keyof typeof MOVING;

/** Recipes drifting past, edge to edge. Decorative: the section's text says what they are. */
export function MovingRecipes({ layout, className }: { layout: MovingLayout; className?: string }) {
  const Layout = MOVING[layout];
  return (
    <div aria-hidden className={cn("hd-moving", className)}>
      <Layout />
    </div>
  );
}
