"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDialKitController } from "dialkit";
import { Button } from "@/components/ui/button";
import {
  FOODS,
  HANDLES,
  NONE,
  TONES,
  TOOLS,
  TOPPINGS,
  TOPPING_WIDTHS,
  VESSELS,
  review,
  surfaceOf,
  toDials,
  toDish,
  toLabel,
  toToppings,
  toppingKinds,
  toppingLabel,
  toppingTone,
  vesselDefaults,
  type Dish,
  type Topping,
} from "@/lib/illustration-maker";
import { StageHandle } from "./StageHandle";
import { ToppingDials } from "./ToppingDials";
import type { Stage } from "./Workbench";

const options = (values: string[]) => values.map((value) => ({ value, label: toLabel(value) }));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const hundredths = (value: number) => Math.round(value * 100) / 100;
const patchesOf = (dish: Dish) => (dish.food?.[0] === "liquid" ? dish.food[2] : undefined);

/** Edits a vessel and what is in it. Remount it with a new key to open another one. */
export function DishEditor({
  start,
  session,
  stage,
  onChange,
}: {
  start: Dish;
  session: number;
  stage: Stage;
  onChange: (dish: Dish) => void;
}) {
  const [toppings, setToppings] = useState(() => toToppings(start));
  const [patches] = useState(() => patchesOf(start));
  const [selected, setSelected] = useState<number | null>(null);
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
  const notes = review(dish);
  const surface = surfaceOf(dish);

  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => latest.current(dish), [dish]);

  // A new shape starts with its own proportions, handles and lid. It keeps the chosen color.
  const { shape } = values.vessel;
  const lastShape = useRef(shape);
  const { setValues } = dials;
  useEffect(() => {
    if (lastShape.current === shape) return;
    lastShape.current = shape;
    const { width, depth, handles, lid, fire } = vesselDefaults(shape);
    setValues({ vessel: { width, depth, handles, lid, fire } });
  }, [shape, setValues]);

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

  return (
    <>
      {stage(
        surface &&
          toppings.map((topping) => (
            <StageHandle
              key={topping.key}
              label={toppingLabel(topping.name)}
              x={surface.cx + topping.across * surface.rx}
              y={surface.cy + topping.back * surface.ry}
              size={Math.max(12, TOPPING_WIDTHS[topping.name] * topping.size + 3)}
              selected={topping.key === selected}
              onSelect={() => setSelected(topping.key)}
              onMove={(x, y) =>
                move(topping.key, (x - surface.cx) / surface.rx, (y - surface.cy) / surface.ry)
              }
              onRemove={() => remove(topping.key)}
            />
          )),
        () => setSelected(null)
      )}
      <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2">
        {active ? (
          <>
            <span className="mr-1 text-sm font-medium">{toppingLabel(active.name)}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                add({
                  name: active.name,
                  tone: active.tone,
                  size: active.size,
                  turn: active.turn,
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
          </>
        ) : (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {toppings.length
              ? "Drag a topping to move it. Select one to change its size, color or variant."
              : "Add a topping below."}
          </p>
        )}
      </div>

      <h2 className="mb-2 mt-4 text-sm font-medium">Add a topping</h2>
      <div className="flex flex-wrap gap-2">
        {TOPPINGS.map((topping) => (
          <Button
            key={topping}
            size="sm"
            variant="outline"
            onClick={() =>
              add({
                name: `${topping}/${toppingKinds(topping)[0]}`,
                tone: toppingTone(topping),
                across: 0,
                back: 0,
                size: 1,
                turn: 0,
              })
            }
          >
            {toLabel(topping)}
          </Button>
        ))}
      </div>

      <ul aria-live="polite" className="mt-4 space-y-1 text-sm text-amber-800 dark:text-amber-300">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      {active && (
        <ToppingDials
          key={active.key}
          panelId={`illustration-topping-${session}-${active.key}`}
          topping={active}
          onChange={(update) => change(active.key, update)}
        />
      )}
    </>
  );
}
