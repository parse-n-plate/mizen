import { EDGE } from "../../illustrations/geometry.mjs";
import { catalog } from "../../illustrations/catalog.mjs";
import {
  buildDish,
  foodTones,
  reviewDish,
  toolPlacements,
  vesselTones,
} from "../../illustrations/dish.mjs";
import { accent, accents } from "../../illustrations/parts.mjs";
import { color } from "../../illustrations/palette.mjs";
import { renderSvg } from "../../illustrations/render.mjs";

export type Topping = {
  key: number;
  name: string;
  across: number;
  back: number;
  size: number;
  turn: number;
};
type Tool = [name: string, x: number, y: number, size: number, turn: number];
export type Dish = {
  vessel: string;
  tone?: string;
  depth?: number;
  edge?: number;
  food?: [form: string, tone?: string, heightOrPatches?: unknown];
  tool?: Tool;
  accents?: (string | number)[][];
};

/** The values shown on the dials. Every one always has a value, even when it is unused. */
export type DishDials = {
  vessel: { shape: string; color: string; depth: number };
  food: { kind: string; color: string; height: number };
  tool: { kind: string; across: number; down: number; size: number; turn: number };
  edge: { roughness: number };
};

export const VESSELS = Object.keys(vesselTones);
export const FOODS = Object.keys(foodTones);
export const TONES = Object.keys(color);
export const TOPPINGS = accents;
export const TOOLS = Object.keys(toolPlacements);
export const NONE = "none";

/** Food height when a dish does not set one, matching the defaults in parts.mjs. */
const HEIGHTS: Record<string, number> = { liquid: 14, noodles: 14, rice: 18, salad: 15 };

const defaultTones: Record<string, string> = { ...vesselTones, ...foodTones };
const placements = toolPlacements as unknown as Record<string, Tool>;

type Entry = { id: string; name: string; dish?: Dish };

/** Approved dishes that can be opened in the maker. */
export const STARTERS = (catalog as unknown as Entry[]).filter(
  (entry): entry is Entry & { dish: Dish } => Boolean(entry.dish)
);

export const toLabel = (name: string) => {
  const words = name.replace(/([A-Z])/g, " $1").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const toId = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "untitled";

export function toDials(dish: Dish): DishDials {
  const [kind = NONE, tone, height] = dish.food ?? [];
  const [toolKind, x, y, size, turn] = dish.tool ?? placements.whisk;
  return {
    vessel: {
      shape: dish.vessel,
      color: dish.tone ?? defaultTones[dish.vessel],
      depth: dish.depth ?? 1,
    },
    food: {
      kind,
      color: tone ?? defaultTones[kind] ?? "yolk",
      height: typeof height === "number" ? height : (HEIGHTS[kind] ?? 14),
    },
    tool: { kind: dish.tool ? toolKind : NONE, across: x, down: y, size, turn: turn - 180 },
    edge: { roughness: dish.edge ?? EDGE },
  };
}

export const toToppings = (dish: Dish): Topping[] =>
  (dish.accents ?? []).map(([name, across, back, size = 1, turn = 0], key) => ({
    key,
    name: String(name),
    across: Number(across),
    back: Number(back),
    size: Number(size),
    turn: Number(turn),
  }));

/** The dish as catalog data, leaving out anything still at its default. */
export function toDish(
  { vessel, food, tool, edge }: DishDials,
  toppings: Topping[],
  patches?: unknown
): Dish {
  const dish: Dish = { vessel: vessel.shape };
  if (vessel.color !== defaultTones[vessel.shape]) dish.tone = vessel.color;
  if (vessel.depth !== 1) dish.depth = vessel.depth;
  if (food.kind !== NONE) {
    dish.food = [food.kind, food.color];
    if (food.kind !== "liquid") dish.food.push(food.height);
    else if (patches) dish.food.push(patches);
  }
  if (tool.kind !== NONE) {
    dish.tool = [tool.kind, tool.across, tool.down, tool.size, tool.turn + 180];
  }
  if (toppings.length) {
    dish.accents = toppings.map(({ name, across, back, size, turn }) => [
      name,
      across,
      back,
      size,
      ...(turn ? [turn] : []),
    ]);
  }
  if (edge.roughness !== EDGE) dish.edge = edge.roughness;
  return dish;
}

export const toSvg = (id: string, dish: Dish): string =>
  renderSvg({ id, dish, layers: buildDish(dish as never) } as never);

export const review = (dish: Dish): string[] => reviewDish(dish as never);

/** How wide each topping is at size 1, so its handle can fit around it. */
export const TOPPING_WIDTHS: Record<string, number> = Object.fromEntries(
  accents.map((name) => {
    const layers = accent({ cx: 0, cy: 0, rx: 1, ry: 1 }, [name, 0, 0]) as {
      shape: number[][];
    }[];
    const reach = layers.flatMap(({ shape }) => shape.map(([x, y]) => Math.hypot(x, y)));
    return [name, Math.max(...reach) * 2];
  })
);

/** Text to paste into illustrations/catalog.mjs. */
export function toCatalogEntry(name: string, dish: Dish): string {
  const inline = (value: unknown): string =>
    Array.isArray(value) ? `[${value.map(inline).join(", ")}]` : JSON.stringify(value);
  const lines = Object.entries(dish).map(([key, value]) =>
    key === "accents"
      ? `    accents: [\n${(value as unknown[]).map((item) => `      ${inline(item)},`).join("\n")}\n    ],`
      : `    ${key}: ${inline(value)},`
  );
  return `{\n  id: ${JSON.stringify(toId(name))},\n  name: ${JSON.stringify(name.trim() || "Untitled")},\n  group: "dish",\n  dish: {\n${lines.join("\n")}\n  },\n},\n`;
}
