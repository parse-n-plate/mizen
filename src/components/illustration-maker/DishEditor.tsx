"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  FOODS,
  foodDefaults,
  HANDLES,
  NONE,
  TOOLS,
  TOPPING_CHOICES,
  TOPPING_WIDTHS,
  VESSELS,
  splitTopping,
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
import { ToppingActions } from "./ToppingActions";
import { TuneSlider } from "./Tune";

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
  part,
  tuning,
  onPart,
  onChange,
}: {
  start: Dish;
  part: Part;
  /** Shows exact measurements instead of the pictures. */
  tuning: boolean;
  onPart: (part: Part) => void;
  onChange: (dish: Dish) => void;
}) {
  const [toppings, setToppings] = useState(() => toToppings(start));
  const [patches] = useState(() => patchesOf(start));
  const [selected, setSelected] = useState<number | null>(null);
  // Keys are never reused, so a new topping cannot be mistaken for an old one.
  const nextKey = useRef(toppings.length);

  const [values, setValues] = useState(() => toDials(start));
  const dish = useMemo(() => toDish(values, toppings, patches), [values, toppings, patches]);
  const surface = surfaceOf(dish);

  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => latest.current(dish), [dish]);

  // Tiles show the open dish with one thing changed. They may lag a little behind a drag.
  const shown = useDeferredValue(useMemo(() => ({ values, toppings }), [values, toppings]));
  const preview = (id: string, change: Changes) =>
    toSvg(`tile-${id}`, toDish(merge(shown.values, change), shown.toppings, patches));
  const pick = (change: Changes) => setValues((current) => merge(current, change));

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

  const { vessel, food, tool, edge } = values;
  const kindOf = (name: string) => splitTopping(name)[0];
  const versions = active
    ? TOPPING_CHOICES.filter(({ name }) => kindOf(name) === kindOf(active.name))
    : [];
  const round = vessel.shape !== "plate";
  /** A new food brings its own height, and its own color unless this one was recolored. */
  const foodTo = (kind: string) => {
    if (kind === food.kind || kind === NONE) return { kind };
    const { color, height } = foodDefaults(kind);
    return food.color === foodDefaults(food.kind).color
      ? { kind, color, height }
      : { kind, height };
  };
  const adjust = (update: Partial<Topping>) => active && change(active.key, update);
  const resize = (by: number) =>
    active && adjust({ size: hundredths(clamp(active.size + by, 0.5, 2)) });

  const stage = (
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
  );

  if (tuning) {
    return (
      <>
        {stage}
        <Section title="Vessel">
          <TuneSlider
            label="Width"
            value={vessel.width}
            range={[0.7, 1.15, 0.01]}
            onChange={(width) => pick({ vessel: { width } })}
          />
          <TuneSlider
            label="Depth"
            value={vessel.depth}
            range={[0.6, 1.15, 0.01]}
            onChange={(depth) => pick({ vessel: { depth } })}
          />
        </Section>
        {/* A liquid always fills to the same level. */}
        {food.kind !== NONE && food.kind !== "liquid" && (
          <Section title="Food">
            <TuneSlider
              label="Height"
              value={food.height}
              range={[0, 32, 1]}
              onChange={(height) => pick({ food: { height } })}
            />
          </Section>
        )}
        {active ? (
          <Section title={toppingLabel(active.name)}>
            {versions.length > 1 && (
              <div className="mb-4">
                <Tiles>
                  {versions.map(({ name, label, svg }) => (
                    <Tile
                      key={name}
                      label={label}
                      svg={svg}
                      selected={active.name === name}
                      onPick={() =>
                        // A new version takes its own color, unless the old one had been recolored.
                        adjust(
                          active.tone === toppingTone(active.name)
                            ? { name, tone: toppingTone(name) }
                            : { name }
                        )
                      }
                    />
                  ))}
                </Tiles>
              </div>
            )}
            <TuneSlider
              label="Size"
              value={active.size}
              range={[0.5, 2, 0.05]}
              onChange={(size) => adjust({ size })}
            />
            <TuneSlider
              label="Turn"
              value={active.turn}
              range={[-180, 180, 1]}
              unit="°"
              onChange={(turn) => adjust({ turn })}
            />
          </Section>
        ) : (
          surface &&
          toppings.length > 0 && (
            <Section title="Toppings">
              <p className="text-sm text-stone-500 dark:text-stone-400">
                Tap a topping on the drawing to adjust it.
              </p>
            </Section>
          )
        )}
        {tool.kind !== NONE && (
          <Section title={toLabel(tool.kind)}>
            <TuneSlider
              label="Left to right"
              value={tool.across}
              range={[70, 130, 1]}
              onChange={(across) => pick({ tool: { across } })}
            />
            <TuneSlider
              label="Up and down"
              value={tool.down}
              range={[50, 90, 1]}
              onChange={(down) => pick({ tool: { down } })}
            />
            <TuneSlider
              label="Size"
              value={tool.size}
              range={[0.35, 0.75, 0.01]}
              onChange={(size) => pick({ tool: { size } })}
            />
            <TuneSlider
              label="Turn"
              value={tool.turn}
              range={[-30, 30, 1]}
              unit="°"
              onChange={(turn) => pick({ tool: { turn } })}
            />
          </Section>
        )}
        <Section title="Edge">
          <TuneSlider
            label="Roughness"
            value={edge.roughness}
            range={[0, 1.2, 0.02]}
            onChange={(roughness) => pick({ edge: { roughness } })}
          />
        </Section>
      </>
    );
  }

  return (
    <>
      {stage}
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
              <ToppingActions
                size={active.size}
                front={toppings.at(-1)?.key === active.key}
                onResize={resize}
                onDuplicate={() =>
                  add({
                    ...active,
                    across: hundredths(clamp(active.across + 0.2, -1.1, 1.1)),
                    back: hundredths(clamp(active.back + 0.2, -2, 1.1)),
                  })
                }
                onForward={() => bringForward(active.key)}
                onRemove={() => remove(active.key)}
              />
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
    </>
  );
}
