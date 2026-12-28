"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useDialKitController } from "dialkit";
import { Button } from "@/components/ui/button";
import {
  FOODS,
  foodDefaults,
  HANDLES,
  NONE,
  TONES,
  TOOLS,
  TOPPING_CHOICES,
  TOPPING_WIDTHS,
  VESSELS,
  surfaceOf,
  toDials,
  toDish,
  toLabel,
  toSvg,
  toToppings,
  toppingLabel,
  toppingTone,
  vesselDefaults,
  type Dish,
  type DishDials,
  type Part,
  type Topping,
} from "@/lib/illustration-maker";
import { Section, Swatches, Tile, Tiles } from "./Picker";
import { OnStage } from "./Stage";
import { StageHandle } from "./StageHandle";
import { ToppingDials } from "./ToppingDials";

const options = (values: string[]) => values.map((value) => ({ value, label: toLabel(value) }));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const hundredths = (value: number) => Math.round(value * 100) / 100;
const patchesOf = (dish: Dish) => (dish.food?.[0] === "liquid" ? dish.food[2] : undefined);

type Changes = { [Folder in keyof DishDials]?: Partial<DishDials[Folder]> };
const merge = (dials: DishDials, change: Changes): DishDials => ({
  vessel: { ...dials.vessel, ...change.vessel },
  food: { ...dials.food, ...change.food },
  tool: { ...dials.tool, ...change.tool },
  edge: { ...dials.edge, ...change.edge },
});
/** A new shape brings its own proportions, handles and lid, but keeps the chosen color. */
const reshapeTo = (shape: string) => {
  const { width, depth, handles, lid, fire } = vesselDefaults(shape);
  return { shape, width, depth, handles, lid, fire };
};

const PROPORTIONS = [
  { label: "Regular", width: 1, depth: 1 },
  { label: "Low", width: 1.12, depth: 0.7 },
  { label: "Tall", width: 0.8, depth: 1.15 },
];

/** Edits a vessel and what is in it. Remount it with a new key to open another one. */
export function DishEditor({
  start,
  session,
  part,
  onPart,
  onChange,
}: {
  start: Dish;
  session: number;
  part: Part;
  onPart: (part: Part) => void;
  onChange: (dish: Dish) => void;
}) {
  const [toppings, setToppings] = useState(() => toToppings(start));
  const [patches] = useState(() => patchesOf(start));
  const [selected, setSelected] = useState<number | null>(null);
  // The dials of a topping hold their own values, so changes made elsewhere start them afresh.
  const [revision, setRevision] = useState(0);
  // Keys are never reused, so a new topping cannot pick up an old one's dials.
  const nextKey = useRef(toppings.length);

  const [initial] = useState(() => toDials(start));
  const dials = useDialKitController(
    "Dish",
    {
      vessel: {
        shape: { type: "select", options: options(VESSELS), default: initial.vessel.shape },
        color: { type: "select", options: options(TONES), default: initial.vessel.color },
        width: [initial.vessel.width, 0.7, 1.15, 0.01],
        depth: [initial.vessel.depth, 0.6, 1.15, 0.01],
        handles: { type: "select", options: options(HANDLES), default: initial.vessel.handles },
        lid: initial.vessel.lid,
        fire: initial.vessel.fire,
      },
      food: {
        kind: { type: "select", options: options([NONE, ...FOODS]), default: initial.food.kind },
        color: { type: "select", options: options(TONES), default: initial.food.color },
        height: [initial.food.height, 0, 32, 1],
      },
      tool: {
        kind: { type: "select", options: options([NONE, ...TOOLS]), default: initial.tool.kind },
        across: [initial.tool.across, 70, 130, 1],
        down: [initial.tool.down, 50, 90, 1],
        size: [initial.tool.size, 0.35, 0.75, 0.01],
        turn: [initial.tool.turn, -30, 30, 1],
        _collapsed: initial.tool.kind === NONE,
      },
      edge: { roughness: [initial.edge.roughness, 0, 1.2, 0.02] },
    },
    { id: `illustration-dish-${session}` }
  );

  const { values } = dials;
  const dish = useMemo(() => toDish(values, toppings, patches), [values, toppings, patches]);
  const surface = surfaceOf(dish);

  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => latest.current(dish), [dish]);

  // The shape can also be changed on its dial.
  const { shape } = values.vessel;
  const lastShape = useRef(shape);
  const { setValues } = dials;
  useEffect(() => {
    if (lastShape.current === shape) return;
    lastShape.current = shape;
    setValues({ vessel: reshapeTo(shape) });
  }, [shape, setValues]);

  // Tiles show the open dish with one thing changed. They may lag a little behind a drag.
  const shown = useDeferredValue(useMemo(() => ({ values, toppings }), [values, toppings]));
  const preview = (id: string, change: Changes) =>
    toSvg(`tile-${id}`, toDish(merge(shown.values, change), shown.toppings, patches));
  const pick = (change: Changes) => setValues(change);

  const active = toppings.find(({ key }) => key === selected);

  const change = (key: number, update: Partial<Topping>) =>
    setToppings((list) =>
      list.map((topping) => (topping.key === key ? { ...topping, ...update } : topping))
    );
  const move = (key: number, across: number, back: number) =>
    change(key, {
      across: hundredths(clamp(across, -1.1, 1.1)),
      back: hundredths(clamp(back, -2, 1.1)),
    });

  const add = (topping: Omit<Topping, "key">) => {
    const key = nextKey.current++;
    setToppings((list) => [...list, { ...topping, key }]);
    setSelected(key);
  };
  const remove = (key: number) => {
    setToppings((list) => list.filter((topping) => topping.key !== key));
    setSelected(null);
  };
  const bringForward = (key: number) =>
    setToppings((list) => {
      const from = list.findIndex((topping) => topping.key === key);
      if (from < 0 || from === list.length - 1) return list;
      const next = [...list];
      [next[from], next[from + 1]] = [next[from + 1], next[from]];
      return next;
    });

  const { vessel, food, tool } = values;
  const round = vessel.shape !== "plate";
  /** A new food brings its own height, and its own color unless this one was recolored. */
  const foodTo = (kind: string) => {
    if (kind === food.kind || kind === NONE) return { kind };
    const { color, height } = foodDefaults(kind);
    return food.color === foodDefaults(food.kind).color
      ? { kind, color, height }
      : { kind, height };
  };
  const adjust = (update: Partial<Topping>) => {
    if (!active) return;
    change(active.key, update);
    setRevision((count) => count + 1);
  };
  const resize = (by: number) =>
    active && adjust({ size: hundredths(clamp(active.size + by, 0.5, 2)) });

  return (
    <>
      <OnStage onDeselect={() => setSelected(null)}>
        {surface &&
          toppings.map((topping) => (
            <StageHandle
              key={topping.key}
              label={toppingLabel(topping.name)}
              x={surface.cx + topping.across * surface.rx}
              y={surface.cy + topping.back * surface.ry}
              size={Math.max(12, TOPPING_WIDTHS[topping.name] * topping.size * 0.8)}
              selected={part === "toppings" && topping.key === selected}
              onSelect={() => {
                setSelected(topping.key);
                onPart("toppings");
              }}
              onMove={(x, y) =>
                move(topping.key, (x - surface.cx) / surface.rx, (y - surface.cy) / surface.ry)
              }
              onRemove={() => remove(topping.key)}
            />
          ))}
      </OnStage>

      {part === "vessel" && (
        <>
          <Section title="Color">
            <Swatches value={vessel.color} onPick={(color) => pick({ vessel: { color } })} />
          </Section>
          <Section title="Shape">
            <Tiles>
              {VESSELS.map((shape) => (
                <Tile
                  key={shape}
                  label={toLabel(shape)}
                  svg={preview(`shape-${shape}`, { vessel: reshapeTo(shape) })}
                  selected={vessel.shape === shape}
                  onPick={() => pick({ vessel: reshapeTo(shape) })}
                />
              ))}
            </Tiles>
          </Section>
          {round && (
            <>
              <Section title="Proportions">
                <Tiles>
                  {PROPORTIONS.map(({ label, width, depth }) => (
                    <Tile
                      key={label}
                      label={label}
                      svg={preview(`size-${label}`, { vessel: { width, depth } })}
                      selected={vessel.width === width && vessel.depth === depth}
                      onPick={() => pick({ vessel: { width, depth } })}
                    />
                  ))}
                </Tiles>
              </Section>
              <Section title="Handles">
                <Tiles>
                  {HANDLES.map((handles) => (
                    <Tile
                      key={handles}
                      label={toLabel(handles)}
                      name={`Handles: ${handles}`}
                      svg={preview(`handles-${handles}`, { vessel: { handles } })}
                      selected={vessel.handles === handles}
                      onPick={() => pick({ vessel: { handles } })}
                    />
                  ))}
                </Tiles>
              </Section>
              <Section title="Extras">
                <Tiles>
                  <Tile
                    label="Lid"
                    svg={preview("lid", { vessel: { lid: true } })}
                    selected={vessel.lid}
                    onPick={() => pick({ vessel: { lid: !vessel.lid } })}
                  />
                  <Tile
                    label="Fire"
                    svg={preview("fire", { vessel: { fire: true } })}
                    selected={vessel.fire}
                    onPick={() => pick({ vessel: { fire: !vessel.fire } })}
                  />
                </Tiles>
              </Section>
            </>
          )}
        </>
      )}

      {part === "food" && (
        <>
          {food.kind !== NONE && (
            <Section title="Color">
              <Swatches value={food.color} onPick={(color) => pick({ food: { color } })} />
            </Section>
          )}
          <Section title="Food">
            <Tiles>
              {[NONE, ...FOODS].map((kind) => (
                <Tile
                  key={kind}
                  label={toLabel(kind)}
                  name={kind === NONE ? "No food" : toLabel(kind)}
                  svg={preview(`food-${kind}`, { food: foodTo(kind) })}
                  selected={food.kind === kind}
                  onPick={() => pick({ food: foodTo(kind) })}
                />
              ))}
            </Tiles>
          </Section>
        </>
      )}

      {part === "toppings" && (
        <>
          {active ? (
            <Section
              title={toppingLabel(active.name)}
              action={
                <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>
                  Done
                </Button>
              }
            >
              <Swatches value={active.tone} onPick={(tone) => adjust({ tone })} />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => resize(-0.15)}>
                  Smaller
                </Button>
                <Button size="sm" variant="outline" onClick={() => resize(0.15)}>
                  Larger
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    add({
                      ...active,
                      across: hundredths(clamp(active.across + 0.2, -1.1, 1.1)),
                      back: hundredths(clamp(active.back + 0.2, -2, 1.1)),
                    })
                  }
                >
                  Duplicate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={toppings.at(-1)?.key === active.key}
                  onClick={() => bringForward(active.key)}
                >
                  Bring forward
                </Button>
                <Button size="sm" variant="outline" onClick={() => remove(active.key)}>
                  Remove
                </Button>
              </div>
            </Section>
          ) : (
            toppings.length > 0 && (
              <p className="mb-5 text-sm text-stone-600 dark:text-stone-300">
                {surface
                  ? "Drag a topping on the drawing to move it, or tap it to change it."
                  : "The lid covers the toppings. Turn it off under Vessel to move them."}
              </p>
            )
          )}
          <Section title="Add a topping">
            <Tiles>
              {TOPPING_CHOICES.map(({ name, label, svg }) => (
                <Tile
                  key={name}
                  label={label}
                  name={`Add ${label}`}
                  svg={svg}
                  onPick={() =>
                    add({ name, tone: toppingTone(name), across: 0, back: 0, size: 1, turn: 0 })
                  }
                />
              ))}
            </Tiles>
          </Section>
        </>
      )}

      {part === "tool" && (
        <Section title="Tool">
          <Tiles>
            {[NONE, ...TOOLS].map((kind) => (
              <Tile
                key={kind}
                label={toLabel(kind)}
                name={kind === NONE ? "No tool" : toLabel(kind)}
                svg={preview(`tool-${kind}`, { tool: { kind } })}
                selected={tool.kind === kind}
                onPick={() => pick({ tool: { kind } })}
              />
            ))}
          </Tiles>
        </Section>
      )}

      {active && (
        <ToppingDials
          key={`${active.key}-${revision}`}
          panelId={`illustration-topping-${session}-${active.key}-${revision}`}
          topping={active}
          onChange={(update) => change(active.key, update)}
        />
      )}
    </>
  );
}
