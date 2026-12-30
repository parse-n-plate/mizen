import { EDGE } from "../../illustrations/geometry.mjs";
import { catalog, shelves, variants } from "../../illustrations/catalog.mjs";
import { buildDish, foodTones, reviewDish, toolPlacements } from "../../illustrations/dish.mjs";
import {
  buildDrawing,
  drawingShapes,
  drawingChoices as choicesOf,
  drawingRanges,
  drawingUses as usesOf,
  drawingTemplates,
} from "../../illustrations/drawings.mjs";
import { topping, toppingName, toppingVariants } from "../../illustrations/toppings.mjs";
import { buildVessel, vesselHandles, vesselTemplates } from "../../illustrations/vessels.mjs";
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
  /** The kind and its variant, such as "leaf/basil". */
  name: string;
  tone: string;
  across: number;
  back: number;
  size: number;
  turn: number;
};
type Tool = [name: string, x: number, y: number, size: number, turn: number];
export type Dish = {
  vessel: string;
  tone?: string;
  width?: number;
  depth?: number;
  handles?: string;
  lid?: boolean;
  fire?: boolean;
  edge?: number;
  food?: [form: string, tone?: string, heightOrPatches?: unknown];
  tool?: Tool;
  accents?: (string | number)[][];
};

type VesselDials = {
  color: string;
  width: number;
  depth: number;
  handles: string;
  lid: boolean;
  fire: boolean;
};

/** The values shown on the dials. Every one always has a value, even when it is unused. */
export type DishDials = {
  vessel: { shape: string } & VesselDials;
  food: { kind: string; color: string; height: number };
  tool: { kind: string; across: number; down: number; size: number; turn: number };
  edge: { roughness: number };
};

export const VESSELS = Object.keys(vesselTemplates);
export const HANDLES = vesselHandles;
export const FOODS = Object.keys(foodTones);
export const TONES = Object.keys(color);
const toppingTones = toppingVariants as Record<string, Record<string, string>>;
export const TOPPINGS = Object.keys(toppingTones);
export const TOOLS = Object.keys(toolPlacements);
export const NONE = "none";

/** Food height when a dish does not set one, matching the defaults in fillings.mjs. */
const HEIGHTS: Record<string, number> = { liquid: 14, noodles: 14, rice: 18, salad: 15 };

const defaultFoodTones: Record<string, string> = foodTones;
const templates = vesselTemplates as Record<string, { tone: string } & Omit<VesselDials, "color">>;
const placements = toolPlacements as unknown as Record<string, Tool>;

/** How a vessel looks before any dial is turned. */
export const vesselDefaults = (shape: string): VesselDials => {
  const { tone, ...rest } = templates[shape];
  return { color: tone, ...rest };
};

/** A food's usual color and height. */
export const foodDefaults = (kind: string) => ({
  color: defaultFoodTones[kind] ?? "yolk",
  height: HEIGHTS[kind] ?? 14,
});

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
  const base = vesselDefaults(dish.vessel);
  const [kind = NONE, tone, height] = dish.food ?? [];
  const [toolKind, x, y, size, turn] = dish.tool ?? placements.whisk;
  return {
    vessel: {
      shape: dish.vessel,
      color: dish.tone ?? base.color,
      width: dish.width ?? base.width,
      depth: dish.depth ?? base.depth,
      handles: dish.handles ?? base.handles,
      lid: dish.lid ?? base.lid,
      fire: dish.fire ?? base.fire,
    },
    food: {
      kind,
      color: tone ?? foodDefaults(kind).color,
      height: typeof height === "number" ? height : foodDefaults(kind).height,
    },
    tool: { kind: dish.tool ? toolKind : NONE, across: x, down: y, size, turn: turn - 180 },
    edge: { roughness: dish.edge ?? EDGE },
  };
}

/** A kind's variants, starting with the one used when none is named. */
export const toppingKinds = (kind: string) => Object.keys(toppingTones[kind]);

export const splitTopping = (name: string) => toppingName(name) as [kind: string, variant: string];

/** The color a topping has unless it is changed. */
export const toppingTone = (name: string) => {
  const [kind, variant] = splitTopping(name);
  return toppingTones[kind][variant];
};

const TOPPING_LABELS: Record<string, string> = {
  "ball/plain": "Ball",
  "ball/meat": "Meatball",
  "cubes/one": "Cube",
  "cubes/three": "Three cubes",
  "cubes/five": "Five cubes",
  "egg/half": "Half egg",
  "egg/fried": "Fried egg",
  "sauce/chunky": "Sauce",
  "sauce/swirl": "Cream",
  "strips/fan": "Strips",
  "strips/single": "Onion",
  "wedge/tomato": "Tomato wedge",
};

/** What to call a topping. Variants are named after the food they usually are. */
export const toppingLabel = (name: string) => {
  const [kind, variant] = splitTopping(name);
  const label = TOPPING_LABELS[`${kind}/${variant}`];
  return label ?? toLabel(toppingKinds(kind).length > 1 ? variant : kind);
};

export const toToppings = (dish: Dish): Topping[] =>
  (dish.accents ?? []).map(([name, across, back, size = 1, turn = 0, tone], key) => ({
    key,
    name: splitTopping(String(name)).join("/"),
    tone: String(tone ?? toppingTone(String(name))),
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
  const base = vesselDefaults(vessel.shape);
  if (vessel.color !== base.color) dish.tone = vessel.color;
  if (vessel.width !== base.width) dish.width = vessel.width;
  if (vessel.depth !== base.depth) dish.depth = vessel.depth;
  if (vessel.handles !== base.handles) dish.handles = vessel.handles;
  if (vessel.lid !== base.lid) dish.lid = vessel.lid;
  if (vessel.fire !== base.fire) dish.fire = vessel.fire;
  if (food.kind !== NONE) {
    dish.food = [food.kind, food.color];
    if (food.kind !== "liquid") dish.food.push(food.height);
    else if (patches) dish.food.push(patches);
  }
  if (tool.kind !== NONE) {
    dish.tool = [tool.kind, tool.across, tool.down, tool.size, tool.turn + 180];
  }
  if (toppings.length) {
    dish.accents = toppings.map(({ name, tone, across, back, size, turn }) => {
      const [kind, variant] = splitTopping(name);
      const short = variant === toppingKinds(kind)[0] ? kind : name;
      const recolored = tone !== toppingTone(name);
      return [
        short,
        across,
        back,
        size,
        ...(turn || recolored ? [turn] : []),
        ...(recolored ? [tone] : []),
      ];
    });
  }
  if (edge.roughness !== EDGE) dish.edge = edge.roughness;
  return dish;
}

/** `named` labels the shapes of each part, to look up what was clicked. */
export const toSvg = (id: string, dish: Dish, named = false): string =>
  renderSvg({ id, edge: dish.edge, layers: buildDish(dish as never), named } as never);

export const review = (dish: Dish): string[] => reviewDish(dish as never);

/** The surface toppings are placed on, or null when a lid covers it. */
export const surfaceOf = (dish: Dish) => {
  const { surface, closed } = buildVessel(dish as never) as {
    surface: { cx: number; cy: number; rx: number; ry: number };
    closed?: boolean;
  };
  return closed ? null : surface;
};

const TOPPING_NAMES = TOPPINGS.flatMap((kind) =>
  toppingKinds(kind).map((variant) => `${kind}/${variant}`)
);

const drawnTopping = (name: string, size = 1) =>
  topping({ cx: 64, cy: 64, rx: 1, ry: 1 }, [name, 0, 0, size] as never) as {
    shape: number[][];
  }[];

/** How wide each topping is at size 1, so its handle can fit around it. */
export const TOPPING_WIDTHS: Record<string, number> = Object.fromEntries(
  TOPPING_NAMES.map((name) => {
    const reach = drawnTopping(name).flatMap(({ shape }) =>
      shape.map(([x, y]) => Math.hypot(x - 64, y - 64))
    );
    return [name, Math.max(...reach) * 2];
  })
);

/** Every topping drawn large on its own, to pick from. */
export const TOPPING_CHOICES = TOPPING_NAMES.map((name) => ({
  name,
  label: toppingLabel(name),
  svg: renderSvg({
    id: `topping-${name.replace("/", "-")}`,
    layers: drawnTopping(name, 108 / TOPPING_WIDTHS[name]),
  } as never),
}));

/** Text to paste into illustrations/catalog.mjs. */
function entryText(name: string, kind: string, data: object, group: string): string {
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
const drawingChoices = choicesOf as (shape: string) => Record<string, string[]>;
const drawingUses = usesOf as (shape: string, key: string, spec: object) => boolean;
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
  shine: "details",
  lines: "details",
  spots: "details",
  notches: "details",
  stripes: "details",
  cutEnd: "details",
  topper: "details",
  root: "details",
  count: "details",
  minutes: "details",
  whole: "details",
  bookmark: "details",
  label: "details",
  chunks: "details",
  straw: "details",
  full: "details",
  tied: "details",
  rind: "details",
  holes: "details",
  seeded: "details",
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
  chunks: "pieces",
  full: "filledTo",
  tied: "band",
  seeded: "seeds",
};

const typeOf = (kind: SpecKind, spec: Spec) => String(spec[KINDS[kind].type]);

const templateOf = (kind: SpecKind, spec: Spec): Record<string, SpecValue> => ({
  ...KINDS[kind].templates[typeOf(kind, spec)],
  edge: EDGE,
});

/** Every dial that does something for this type of tool, ingredient or drawing. */
export function specDials(kind: SpecKind, spec: Spec): SpecDial[] {
  const detail = (toolDetails as unknown as Record<string, [string, ...Range] | null>)[
    typeOf(kind, spec)
  ];
  const now = { ...templateOf(kind, spec), ...spec };
  return Object.entries(templateOf(kind, spec)).flatMap(([key, fallback]): SpecDial[] => {
    if (kind === "drawing" && !drawingUses(typeOf(kind, spec), key, now)) return [];
    const value = (spec[key] ?? fallback) as SpecValue;
    const named = kind === "drawing" && drawingChoices(typeOf(kind, spec))[key];
    if (named) return [{ key, label: key, group: "details", options: named, value: String(value) }];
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

const PICTURE_LABELS: Record<string, string> = {
  calyx: "Tomato top",
  fronds: "Carrot top",
  both: "Picture and text",
};
const CHOICE_LABELS: Record<string, string> = { left: "Left page", right: "Right page" };

type Choice = { label: string; value: SpecValue };
export type SpecChoices = { key: string; label: string; options: Choice[] };

const steps = (labels: string[], values: SpecValue[]): Choice[] =>
  labels.map((label, i) => ({ label, value: values[i] }));

/**
 * The few changes worth offering as pictures. Everything finer has a slider.
 * Sizes are relative to `base`, the approved illustration this one started as.
 */
export function specChoices(kind: SpecKind, spec: Spec, base: Spec): SpecChoices[] {
  const start = { ...templateOf(kind, spec), ...base };
  const scaled = (key: string, factors: number[]) =>
    factors.map((factor) => {
      const [min, max, step] = KINDS[kind].ranges[key];
      const value = Number(start[key]) * factor;
      return Math.min(max, Math.max(min, factor === 1 ? value : Math.round(value / step) * step));
    });
  const tilt: SpecChoices = {
    key: "lean",
    label: "Tilt",
    options: steps(
      ["Left", "As drawn", "Right"],
      [-25, 0, 25].map((turn) => {
        const [min, max] = KINDS[kind].ranges.lean;
        return Math.min(max, Math.max(min, Number(start.lean) + turn));
      })
    ),
  };
  const pictures = (key: string, label: string, options: string[]): SpecChoices => ({
    key,
    label,
    options: options.map((value) => ({ value, label: PICTURE_LABELS[value] ?? toLabel(value) })),
  });
  const count = (key: string, label: string, [min, max]: number[]): SpecChoices => ({
    key,
    label,
    options: Array.from({ length: max - min + 1 }, (_, i) => ({
      label: String(min + i),
      value: min + i,
    })),
  });

  const amount = count("amount", "Amount", ingredientRanges.amount);
  if (kind === "drawing") {
    const shape = typeOf(kind, spec);
    const now = { ...start, ...spec };
    return [
      Object.entries(drawingChoices(shape))
        .filter(([key]) => drawingUses(shape, key, now))
        .map(([key, options]) => pictures(key, CHOICE_LABELS[key] ?? toLabel(key), options)),
      "count" in start ? count("count", "Marks", drawingRanges.count) : [],
      "amount" in start ? amount : [],
      tilt,
    ].flat();
  }
  if (kind === "tool") {
    const detail = (toolDetails as unknown as Record<string, [string, ...Range] | null>)[
      typeOf(kind, spec)
    ];
    return [
      {
        key: "length",
        label: "Handle",
        options: steps(["Short", "Regular", "Long"], scaled("length", [0.6, 1, 1.45])),
      },
      // A step of 1 means it counts something, such as the tines of a fork.
      detail?.[3] === 1 ? count("detail", toLabel(detail[0]), [detail[1], detail[2]]) : [],
    ].flat();
  }
  const width: SpecChoices = {
    key: "width",
    label: "Width",
    options: steps(["Narrow", "Regular", "Wide"], scaled("width", [0.8, 1, 1.2])),
  };
  const family = typeOf(kind, spec);
  if (family === "half") return [pictures("center", "Center", ingredientCenters), width, amount];
  const top = pictures("topper", "Top", ingredientTops);
  if (family === "long") {
    const bend = {
      key: "bend",
      label: "Bend",
      options: steps(["Left", "Straight", "Right"], [-24, 0, 24]),
    };
    return [top, bend, width, amount];
  }
  return [top, count("spots", "Spots", ingredientRanges.spots), width, amount];
}

export const specSvg = (kind: SpecKind, id: string, spec: Spec): string =>
  renderSvg({ id, edge: spec.edge, layers: KINDS[kind].build(spec as never) } as never);

export const specHandles = (kind: SpecKind, spec: Spec): Point[] =>
  kind === "ingredient" ? (ingredientHandles(spec as never) as Point[]) : [];

/** The spec without anything that matches the template. */
function trimSpec(kind: SpecKind, spec: Spec) {
  const template = templateOf(kind, spec);
  return Object.fromEntries(
    Object.entries(spec).filter(([key, value]) =>
      key === "nudges"
        ? (value as Point[] | undefined)?.some(([x, y]) => x || y)
        : value !== undefined && value !== template[key]
    )
  );
}

/* ----------------------------------------------------------- the maker */

export const TABS = [
  { id: "dish", label: "Dishes" },
  { id: "food", label: "Food" },
  { id: "kitchen", label: "Kitchen" },
] as const;
export type Tab = (typeof TABS)[number]["id"];

/** An illustration being edited. `from` is the approved one it started as. */
export type Draft = { from: string; name: string } & (
  | { kind: "dish"; data: Dish }
  | { kind: SpecKind; data: Spec }
);
export type Starter = Draft & { group: Tab; variant?: string };

const families = Object.entries(variants as Record<string, Record<string, string>>);
const variantOf = (id: string) => families.find(([, members]) => id in members)?.[1][id];

export const STARTERS: Starter[] = (
  catalog as unknown as ({ id: string; name: string; group: Tab } & Record<string, unknown>)[]
).map((entry) => {
  const kind = (["dish", "tool", "ingredient", "drawing"] as const).find((key) => entry[key])!;
  const { id, name, group } = entry;
  return { from: id, name, group, variant: variantOf(id), kind, data: entry[kind] } as Starter;
});

/** Every icon under the heading it is listed under. */
export const SHELVES: { title: string; icons: Starter[] }[] = Object.entries(shelves).map(
  ([title, ids]) => ({ title, icons: ids.map((id) => STARTERS.find(({ from }) => from === id)!) })
);

/** The icons that are versions of the same thing as this one, itself included. */
export const variantsOf = (id: string): Starter[] => {
  const members = families.find(([, ids]) => id in ids)?.[1] ?? {};
  return Object.keys(members).map((member) => STARTERS.find(({ from }) => from === member)!);
};

/** The approved illustration a draft started as, without later changes. */
export const originalOf = (id: string) => STARTERS.find(({ from }) => from === id);

/** The parts of an illustration, in the order the maker offers them. */
export const PARTS = {
  variant: { label: "Variant", icon: "eggs" },
  vessel: { label: "Vessel", icon: "pot" },
  food: { label: "Food", icon: "noodle-nest" },
  toppings: { label: "Toppings", icon: "tomato" },
  tool: { label: "Tool", icon: "whisk" },
  color: { label: "Color", icon: "orange-half" },
  shape: { label: "Shape", icon: "ruler" },
} as const;
export type Part = keyof typeof PARTS;

/** Icons that come in several versions also offer those, before anything else. */
export const partsOf = (kind: Starter["kind"], from = ""): Part[] => [
  ...(variantsOf(from).length ? (["variant"] as const) : []),
  ...(kind === "dish"
    ? (["vessel", "food", "toppings", "tool"] as const)
    : (["color", "shape"] as const)),
];

/** The color shown on a swatch. */
export const swatch = (tone: string) => (color as Record<string, { main: string }>)[tone].main;

export const drawDraft = (
  id: string,
  draft: Pick<Starter, "kind" | "data">,
  named = false
): string =>
  draft.kind === "dish"
    ? toSvg(id, draft.data as Dish, named)
    : specSvg(draft.kind, id, draft.data as Spec);

const PAINTS = Object.fromEntries(
  Object.entries(color as Record<string, Record<string, string>>)
    .reverse()
    .flatMap(([tone, shades]) =>
      Object.entries(shades)
        .reverse()
        .map(([shade, hex]) => [hex, `${tone} ${shade}`])
    )
);
/** The palette name of a color in a drawing, such as "blue shade". */
export const paintName = (hex: string) => PAINTS[hex] ?? hex;

/** Text to paste into illustrations/catalog.mjs. */
export const draftEntry = ({ name, kind, data }: Draft, tab: Tab): string =>
  entryText(name, kind, kind === "dish" ? data : trimSpec(kind, data), tab);
