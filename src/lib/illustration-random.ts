import {
  STARTERS,
  TONES,
  TOOLS,
  TOPPING_CHOICES,
  TOPPING_WIDTHS,
  drawDraft,
  originalOf,
  review,
  specChoices,
  specDials,
  surfaceOf,
  type Dish,
  type Draft,
  type Part,
  type Spec,
  type SpecKind,
  type Tab,
} from "./illustration-maker";

type Random = () => number;
const pick = <T>(list: readonly T[], random: Random): T => list[Math.floor(random() * list.length)];

export const shuffled = <T>(list: readonly T[], random: Random): T[] =>
  list
    .map((item) => [random(), item] as const)
    .sort(([a], [b]) => a - b)
    .map(([, item]) => item);

const hundredths = (value: number) => Math.round(value * 100) / 100;

/* ------------------------------------------------------ parts of a dish */

const VESSELS = ["bowl", "bowl", "shallowBowl", "skillet", "saucepan", "pot", "plate"];
/** Strong colors that no food below shares. */
const VESSEL_TONES = ["blue", "sky", "forest", "purple", "charcoal"];
const FOODS: Record<string, string[]> = {
  liquid: ["yolk", "red", "orange", "brown", "butter"],
  noodles: ["yolk", "butter"],
  rice: ["cream"],
  salad: ["green"],
};
/** Rows of toppings, across and front to back, spaced so neighbors stay separate. */
const LAYOUTS = [
  [
    [-0.55, 0.1],
    [0.05, -0.35],
    [0.5, 0.35],
  ],
  [
    [-0.62, 0.15],
    [-0.2, -0.45],
    [0.18, 0.4],
    [0.6, -0.2],
  ],
];

/** A lid hides whatever goes in, so filling a dish takes it off. */
const uncovered = (dish: Dish): Dish => (surfaceOf(dish) ? dish : { ...dish, lid: false });

function randomVessel({ food, accents, tool, edge }: Dish, random: Random): Dish {
  const rest = { food, accents, tool, edge };
  const kept = Object.fromEntries(Object.entries(rest).filter(([, value]) => value !== undefined));
  if (!food && !accents?.length) {
    return {
      vessel: pick(["bowl", "shallowBowl", "skillet", "saucepan", "pot"], random),
      tone: pick(TONES, random),
      width: pick([0.8, 1, 1.12], random),
      depth: pick([0.7, 1, 1.15], random),
      handles: pick(["none", "long", "loops"], random),
      lid: random() < 0.4,
      fire: random() < 0.2,
      ...kept,
    };
  }
  return uncovered({
    vessel: pick(VESSELS, random),
    tone: pick(VESSEL_TONES, random),
    ...kept,
  });
}

function randomFood(dish: Dish, random: Random): Dish {
  const form = pick(Object.keys(FOODS), random);
  return { ...uncovered(dish), food: [form, pick(FOODS[form], random)] };
}

function randomToppings(dish: Dish, random: Random): Dish {
  const names = shuffled(TOPPING_CHOICES, random)
    .slice(0, 1 + Math.floor(random() * 3))
    .map(({ name }) => name);
  const spots = pick(LAYOUTS, random);
  const side = random() < 0.5 ? -1 : 1;
  const width = spots.length > 3 ? 22 : 26;
  const accents = spots
    .map(([across, back], i) => {
      const name = names[i % names.length];
      const size = Math.min(1.8, Math.max(0.5, width / TOPPING_WIDTHS[name]));
      const turn = Math.round(random() * 40 - 20);
      return { back, item: [name, across * side, back, hundredths(size), turn] };
    })
    // Back to front, so nearer toppings overlap the ones behind them.
    .sort((a, b) => a.back - b.back)
    .map(({ item }) => item);
  return { ...uncovered(dish), accents };
}

const randomTool = (dish: Dish, random: Random): Dish => {
  const [, ...place] = dish.tool ?? ["", 119, 70, 0.54, 180];
  return { ...uncovered(dish), tool: [pick(TOOLS, random), ...place] as Dish["tool"] };
};

const DISH_PARTS: Partial<Record<Part, (dish: Dish, random: Random) => Dish>> = {
  vessel: randomVessel,
  food: randomFood,
  toppings: randomToppings,
  tool: randomTool,
};

/* ------------------------------------------- parts of everything else */

/** Colors that food comes in. A blue lemon is not much use. */
const FOOD_TONES = TONES.filter((tone) => !["blue", "sky", "charcoal", "steel"].includes(tone));

function randomColors(kind: SpecKind, spec: Spec, tab: Tab, random: Random): Spec {
  // Each part gets a color of its own, so none of them blend together.
  const tones = shuffled(tab === "food" ? FOOD_TONES : TONES, random);
  const next = { ...spec };
  specDials(kind, spec)
    .filter(({ group }) => group === "color")
    .forEach(({ key }, i) => {
      next[key] = tones[i % tones.length];
    });
  return next;
}

function randomShape(kind: SpecKind, spec: Spec, base: Spec, random: Random, skip: string[] = []) {
  const next: Spec = { ...spec };
  for (const { key, options } of specChoices(kind, spec, base)) {
    if (!skip.includes(key)) next[key] = pick(options, random).value;
  }
  return next;
}

/* ---------------------------------------------------- what the maker uses */

/**
 * Changes one part of an illustration and leaves the others as they are.
 * The result always looks different, and breaks no rule that was not already broken.
 */
export function randomPart(
  draft: Draft,
  part: Part,
  tab: Tab,
  random: Random = Math.random
): Draft {
  const before = drawDraft("random", draft);
  // A few tries are nearly always enough. The limit is for dishes that already break rules.
  for (let tries = 0; tries < 60; tries++) {
    let next: Draft;
    if (draft.kind === "dish") {
      const data = DISH_PARTS[part]?.(draft.data, random);
      if (!data) return draft;
      if (review(data).some((note) => !review(draft.data).includes(note))) continue;
      next = { ...draft, data };
    } else {
      const { kind, data: spec } = draft;
      const base = (originalOf(draft.from)?.data ?? spec) as Spec;
      if (part !== "color" && part !== "shape") return draft;
      const data =
        part === "color"
          ? randomColors(kind, spec, tab, random)
          : randomShape(kind, spec, base, random);
      next = { ...draft, data };
    }
    if (drawDraft("random", next) !== before) return next;
  }
  return draft;
}

/**
 * A new illustration for a tab. Dishes and cookware are put together from parts.
 * Foods and tools start from an approved one, other than `current`, and vary its
 * shape. Only kitchen things change color.
 */
export function randomDraft(tab: Tab, random: Random = Math.random, current = ""): Draft {
  if (tab === "dish") {
    let data: Dish;
    do {
      // The vessel comes last, so it can suit what goes in it.
      const filled = randomToppings(randomFood({ vessel: "bowl" }, random), random);
      data = randomVessel(filled, random);
    } while (review(data).length);
    return { from: "", name: "Random dish", kind: "dish", data };
  }
  const starter = pick(
    STARTERS.filter(({ group, from }) => group === tab && from !== current),
    random
  );
  if (starter.kind === "dish") {
    const data = randomVessel({ vessel: "bowl" }, random);
    return { from: "", name: "Random pan", kind: "dish", data };
  }
  const { from, name, kind, data: base } = starter;
  // A top or a center is what makes a food recognizable, so a whole new one keeps it.
  const shaped = randomShape(kind, base, base, random, ["topper", "center"]);
  const data = tab === "kitchen" ? randomColors(kind, shaped, tab, random) : shaped;
  return { from, name, kind, data };
}
