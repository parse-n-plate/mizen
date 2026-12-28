import { EDGE } from "../../illustrations/geometry.mjs";
import { catalog } from "../../illustrations/catalog.mjs";
import {
  buildDish,
  foodTones,
  reviewDish,
  toolPlacements,
  vesselTones,
} from "../../illustrations/dish.mjs";
import {
  buildDrawing,
  drawingShapes,
  drawingGroups,
  drawingRanges,
  drawingTemplates,
} from "../../illustrations/drawings.mjs";
import { accent, accents } from "../../illustrations/parts.mjs";
import { color } from "../../illustrations/palette.mjs";
import {
  buildIngredient,
  ingredientCenters,
  ingredientFamilies,
  ingredientHandles,
  ingredientRanges,
  ingredientTemplates,
  ingredientTops,
} from "../../illustrations/ingredient.mjs";
import { renderSvg } from "../../illustrations/render.mjs";
import {
  buildTool,
  toolDetails,
  toolHeads,
  toolRanges,
  toolTemplates,
} from "../../illustrations/tool.mjs";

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

type Entry = {
  id: string;
  name: string;
  dish?: Dish;
  tool?: Spec;
  ingredient?: Spec;
  drawing?: Spec;
};
const entries = catalog as unknown as Entry[];

/** Approved dishes that can be opened in the maker. */
export const STARTERS = entries.filter((entry): entry is Entry & { dish: Dish } =>
  Boolean(entry.dish)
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
  renderSvg({ id, edge: dish.edge, layers: buildDish(dish as never) } as never);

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
  return entryText(name, "dish", dish);
}

function entryText(name: string, kind: string, data: object, group = kind): string {
  const inline = (value: unknown): string =>
    Array.isArray(value) ? `[${value.map(inline).join(", ")}]` : JSON.stringify(value);
  const lines = Object.entries(data).map(([key, value]) =>
    key === "accents"
      ? `    accents: [\n${(value as unknown[]).map((item) => `      ${inline(item)},`).join("\n")}\n    ],`
      : `    ${key}: ${inline(value)},`
  );
  return `{\n  id: ${JSON.stringify(toId(name))},\n  name: ${JSON.stringify(name.trim() || "Untitled")},\n  group: ${JSON.stringify(group)},\n  ${kind}: {\n${lines.join("\n")}\n  },\n},\n`;
}

/* ------------------------------------------- tools, ingredients, drawings */

type SpecValue = string | number | boolean;
export type Point = [x: number, y: number];
/** A tool, ingredient or drawing: its type, plus whatever differs from that type's template. */
export type Spec = { [key: string]: SpecValue | Point[] | undefined; nudges?: Point[] };
export type SpecKind = "tool" | "ingredient" | "drawing";

type Range = [min: number, max: number, step: number];
export type SpecDial =
  | { key: string; label: string; group: string; range: Range; value: number }
  | { key: string; label: string; group: string; options: string[]; value: string }
  | { key: string; label: string; group: string; value: boolean };

const KINDS = {
  tool: {
    type: "head",
    types: toolHeads,
    templates: toolTemplates as Record<string, Record<string, SpecValue>>,
    ranges: toolRanges as unknown as Record<string, Range>,
    build: buildTool,
  },
  ingredient: {
    type: "family",
    types: ingredientFamilies,
    templates: ingredientTemplates as Record<string, Record<string, SpecValue>>,
    ranges: ingredientRanges as unknown as Record<string, Range>,
    build: buildIngredient,
  },
  drawing: {
    type: "shape",
    types: drawingShapes,
    templates: drawingTemplates as unknown as Record<string, Record<string, SpecValue>>,
    ranges: drawingRanges as unknown as Record<string, Range>,
    build: buildDrawing,
  },
};

/** Which folder a dial sits in. Anything not listed goes in Shape. */
const GROUPS: Record<string, string> = {
  color: "color",
  headColor: "color",
  rimColor: "color",
  centerColor: "color",
  shade: "details",
  mark: "details",
  lines: "details",
  spots: "details",
  notches: "details",
  stripes: "details",
  cutEnd: "details",
  topper: "details",
  root: "details",
  count: "details",
  fire: "details",
  rim: "center",
  center: "center",
  centerSize: "center",
  centerDown: "center",
};

/** Dial labels that read better than the name used in the catalog. */
const LABELS: Record<string, string> = {
  color: "main",
  headColor: "head",
  rimColor: "rim",
  centerColor: "center",
  length: "handleLength",
  width: "width",
  top: "topPoint",
  bottom: "bottomPoint",
  tipWidth: "pointWidth",
  topper: "top",
  center: "kind",
  centerSize: "size",
  centerDown: "position",
  count: "markCount",
};

export const FAMILY_LABELS: Record<string, string> = {
  round: "Round",
  long: "Long",
  half: "Cut in half",
  kitchen: "Kitchen",
  food: "Food",
};

const typeOf = (kind: SpecKind, spec: Spec) => String(spec[KINDS[kind].type]);

const templateOf = (kind: SpecKind, spec: Spec): Record<string, SpecValue> => ({
  ...KINDS[kind].templates[typeOf(kind, spec)],
  edge: EDGE,
});

const drawingGroup = (spec: Spec) =>
  (drawingGroups as Record<string, string>)[typeOf("drawing", spec)];

/** The heading a starter sits under in the maker. */
const starterGroup = (kind: SpecKind, spec: Spec) => {
  if (kind === "ingredient") return typeOf(kind, spec);
  if (kind === "drawing") return drawingGroup(spec) === "tool" ? "kitchen" : "food";
  return "";
};

export const specStarters = (kind: SpecKind) =>
  entries.flatMap(({ id, name, [kind]: spec }) =>
    spec ? [{ id, name, spec, group: starterGroup(kind, spec) }] : []
  );

/** Every dial that does something for this type of tool, ingredient or drawing. */
export function specDials(kind: SpecKind, spec: Spec): SpecDial[] {
  const detail = (toolDetails as unknown as Record<string, [string, ...Range] | null>)[
    typeOf(kind, spec)
  ];
  return Object.entries(templateOf(kind, spec)).flatMap(([key, fallback]): SpecDial[] => {
    const value = (spec[key] ?? fallback) as SpecValue;
    if (kind === "drawing" && typeof value === "string") {
      return [{ key, label: key, group: "color", options: TONES, value }];
    }
    const base = {
      key,
      label: LABELS[key] ?? key,
      group: key === "edge" ? "edge" : (GROUPS[key] ?? "shape"),
    };
    if (key === "edge") {
      return [{ ...base, label: "roughness", range: [0, 1.2, 0.02], value: Number(value) }];
    }
    if (key === "detail") {
      if (!detail) return [];
      const [label, ...range] = detail;
      return [{ ...base, label, group: "details", range, value: Number(value) }];
    }
    if (typeof value === "boolean") return [{ ...base, value }];
    if (typeof value === "number") return [{ ...base, range: KINDS[kind].ranges[key], value }];
    const choices =
      key === "topper" ? ingredientTops : key === "center" ? ingredientCenters : TONES;
    return [{ ...base, options: choices, value }];
  });
}

export const specSvg = (kind: SpecKind, id: string, spec: Spec): string =>
  renderSvg({ id, edge: spec.edge, layers: KINDS[kind].build(spec as never) } as never);

export const specHandles = (kind: SpecKind, spec: Spec): Point[] =>
  kind === "ingredient" ? (ingredientHandles(spec as never) as Point[]) : [];

/** The entry without anything that matches the template. */
export function specEntry(kind: SpecKind, name: string, spec: Spec): string {
  const template = templateOf(kind, spec);
  const data = Object.fromEntries(
    Object.entries(spec).filter(([key, value]) =>
      key === "nudges"
        ? (value as Point[] | undefined)?.some(([x, y]) => x || y)
        : value !== undefined && value !== template[key]
    )
  );
  return entryText(name, kind, data, kind === "drawing" ? drawingGroup(spec) : kind);
}
