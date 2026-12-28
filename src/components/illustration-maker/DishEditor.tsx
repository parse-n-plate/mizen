"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useDialKitController } from "dialkit";
import { Button } from "@/components/ui/button";
import {
  FOODS,
  NONE,
  STARTERS,
  TONES,
  TOOLS,
  TOPPINGS,
  TOPPING_WIDTHS,
  VESSELS,
  review,
  toCatalogEntry,
  toDials,
  toDish,
  toLabel,
  toSvg,
  toToppings,
  type Dish,
  type Topping,
} from "@/lib/illustration-maker";
import { vessels } from "../../../illustrations/parts.mjs";
import { readDraft, writeDraft } from "./draft";
import { StageHandle } from "./StageHandle";
import { ToppingDials } from "./ToppingDials";
import { Workbench } from "./Workbench";

type Draft = { name: string; dish: Dish };
type Surface = { cx: number; cy: number; rx: number; ry: number };

const DRAFT_KEY = "mizen-illustration-draft";
const starters = STARTERS.map((item) => ({
  ...item,
  group: "",
  svg: toSvg(`starter-${item.id}`, item.dish),
}));

const firstDraft = (): Draft =>
  readDraft<Draft>(DRAFT_KEY, ({ dish }) => toSvg("draft", dish)) ??
  STARTERS.find(({ id }) => id === "ramen") ??
  STARTERS[0];

const options = (values: string[]) => values.map((value) => ({ value, label: toLabel(value) }));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const hundredths = (value: number) => Math.round(value * 100) / 100;
const patchesOf = (dish: Dish) => (dish.food?.[0] === "liquid" ? dish.food[2] : undefined);

export function DishEditor({ tabs }: { tabs: ReactNode }) {
  const [start] = useState(firstDraft);
  const [name, setName] = useState(start.name);
  const [toppings, setToppings] = useState(() => toToppings(start.dish));
  const [patches, setPatches] = useState(() => patchesOf(start.dish));
  const [selected, setSelected] = useState<number | null>(null);
  // Keys are never reused, so a new topping cannot pick up an old one's dials.
  const nextKey = useRef(toppings.length);

  const [initial] = useState(() => toDials(start.dish));
  const dials = useDialKitController(
    "Dish",
    {
      vessel: {
        shape: { type: "select", options: options(VESSELS), default: initial.vessel.shape },
        color: { type: "select", options: options(TONES), default: initial.vessel.color },
        depth: [initial.vessel.depth, 0.6, 1.15, 0.01],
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
    { id: "illustration-dish" }
  );

  const { values } = dials;
  const dish = useMemo(() => toDish(values, toppings, patches), [values, toppings, patches]);
  const draw = useCallback((id: string) => toSvg(id, dish), [dish]);
  const notes = review(dish);

  useEffect(() => writeDraft(DRAFT_KEY, { name, dish }), [name, dish]);

  const vessel = vessels[values.vessel.shape as keyof typeof vessels];
  const surface = vessel().surface as Surface;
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

  const open = (draft: Draft) => {
    dials.setValues(toDials(draft.dish));
    setName(draft.name);
    setPatches(patchesOf(draft.dish));
    setToppings(toToppings(draft.dish).map((item) => ({ ...item, key: nextKey.current++ })));
    setSelected(null);
  };

  return (
    <Workbench
      tabs={tabs}
      name={name}
      onName={setName}
      draw={draw}
      entry={() => toCatalogEntry(name, dish)}
      starters={starters}
      onOpen={open}
      onDeselect={() => setSelected(null)}
      handles={toppings.map((topping) => (
        <StageHandle
          key={topping.key}
          label={toLabel(topping.name)}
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
      ))}
    >
      <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2">
        {active ? (
          <>
            <span className="mr-1 text-sm font-medium">{toLabel(active.name)}</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                add({
                  name: active.name,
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
              ? "Drag a topping to move it. Select one to change its size."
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
            onClick={() => add({ name: topping, across: 0, back: 0, size: 1, turn: 0 })}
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
          panelId={`illustration-topping-${active.key}`}
          topping={active}
          onChange={(update) => change(active.key, update)}
        />
      )}
    </Workbench>
  );
}
