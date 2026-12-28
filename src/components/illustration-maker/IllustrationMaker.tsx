"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DialRoot, useDialKitController } from "dialkit";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  toId,
  toLabel,
  toSvg,
  toToppings,
  type Dish,
  type Topping,
} from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";
import { vessels } from "../../../illustrations/parts.mjs";
import { ToppingDials } from "./ToppingDials";

type Draft = { name: string; dish: Dish };
type Surface = { cx: number; cy: number; rx: number; ry: number };

const DRAFT_KEY = "mizen-illustration-draft";
const BACKDROPS = [
  { name: "White", value: "#ffffff" },
  { name: "Dark", value: "#1c1917" },
  { name: "Sky", value: "#cfe8ff" },
];

function readDraft(): Draft {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
    if (draft) {
      // Drawing it proves an older draft still works with the current parts.
      toSvg("draft", draft.dish);
      return draft;
    }
  } catch {
    // Fall through to a fresh start.
  }
  const { name, dish } = STARTERS.find(({ id }) => id === "ramen") ?? STARTERS[0];
  return { name, dish };
}

const options = (values: string[]) => values.map((value) => ({ value, label: toLabel(value) }));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const hundredths = (value: number) => Math.round(value * 100) / 100;
const patchesOf = (dish: Dish) => (dish.food?.[0] === "liquid" ? dish.food[2] : undefined);

const Drawing = ({ svg, className }: { svg: string; className?: string }) => (
  <div
    aria-hidden
    className={cn("[&>svg]:block [&>svg]:size-full", className)}
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

export default function IllustrationMaker() {
  const [start] = useState(readDraft);
  const [name, setName] = useState(start.name);
  const [toppings, setToppings] = useState(() => toToppings(start.dish));
  const [patches, setPatches] = useState(() => patchesOf(start.dish));
  const [selected, setSelected] = useState<number | null>(null);
  const [backdrop, setBackdrop] = useState(BACKDROPS[0].value);
  // Keys are never reused, so a new topping cannot pick up an old one's dials.
  const nextKey = useRef(toppings.length);
  const stage = useRef<HTMLDivElement>(null);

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
  const id = toId(name);
  const svg = useMemo(() => toSvg(id, dish), [id, dish]);
  // Every copy on the page needs its own ids, or they share one set of cut-outs.
  const sizes = useMemo(
    () => [24, 48, 96].map((size) => ({ size, svg: toSvg(`${id}-at-${size}`, dish) })),
    [id, dish]
  );
  const starters = useMemo(
    () => STARTERS.map((item) => ({ ...item, svg: toSvg(`starter-${item.id}`, item.dish) })),
    []
  );
  const notes = review(dish);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ name, dish }));
    } catch {
      // Storage can be full or blocked. The maker still works without it.
    }
  }, [name, dish]);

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

  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(message);
    } catch {
      toast.error("Couldn't copy. Allow clipboard access and try again.");
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${id}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const startDrag = (event: React.PointerEvent<HTMLButtonElement>, topping: Topping) => {
    if (event.button !== 0) return;
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const target = event.currentTarget;
    const perPixel = 128 / box.width;
    const { clientX, clientY, pointerId } = event;
    target.setPointerCapture(pointerId);
    setSelected(topping.key);

    const drag = (moved: PointerEvent) =>
      move(
        topping.key,
        topping.across + ((moved.clientX - clientX) * perPixel) / surface.rx,
        topping.back + ((moved.clientY - clientY) * perPixel) / surface.ry
      );
    const stop = () => {
      target.removeEventListener("pointermove", drag);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    target.addEventListener("pointermove", drag);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  };

  const handleKey = (event: React.KeyboardEvent, topping: Topping) => {
    const step = event.shiftKey ? 5 : 1;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const arrow = arrows[event.key];
    if (arrow) {
      event.preventDefault();
      setSelected(topping.key);
      move(
        topping.key,
        topping.across + arrow[0] / surface.rx,
        topping.back + arrow[1] / surface.ry
      );
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      remove(topping.key);
    } else if (event.key === "Escape") {
      setSelected(null);
    }
  };

  return (
    <main className="min-h-dvh bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="flex flex-wrap items-center gap-3 border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-950 lg:px-6">
        <h1 className="mr-auto text-base font-semibold">Illustration maker</h1>
        <Button variant="ghost" onClick={() => copy(svg, "SVG copied")}>
          Copy SVG
        </Button>
        <Button variant="outline" onClick={download}>
          Download SVG
        </Button>
        <Button onClick={() => copy(toCatalogEntry(name, dish), "Catalog entry copied")}>
          Copy catalog entry
        </Button>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 p-4 lg:grid-cols-[184px_minmax(0,1fr)_300px] lg:p-6">
        <section aria-labelledby="starters" className="min-w-0 max-lg:order-last">
          <h2 id="starters" className="mb-2 text-sm font-medium">
            Start from
          </h2>
          <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
            {starters.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.name}
                aria-label={`Start from ${item.name}`}
                onClick={() => open(item)}
                className="rounded-xl border border-stone-200 bg-white p-2 outline-none hover:border-stone-400 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-600"
              >
                <Drawing svg={item.svg} className="mx-auto aspect-square max-w-20" />
              </button>
            ))}
          </div>
        </section>

        <section aria-label="Drawing" className="min-w-0">
          <div className="mb-3 flex items-center gap-3">
            <Input
              aria-label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="max-w-64 bg-white dark:bg-stone-900"
            />
            <div role="group" aria-label="Background" className="ml-auto flex gap-1">
              {BACKDROPS.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  aria-label={option.name}
                  aria-pressed={backdrop === option.value}
                  onClick={() => setBackdrop(option.value)}
                  className="flex size-9 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]"
                >
                  <span
                    style={{ background: option.value }}
                    className={cn(
                      "size-6 rounded-full border border-stone-300 dark:border-stone-600",
                      backdrop === option.value &&
                        "outline-2 outline-offset-2 outline-[var(--color-blue)]"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div
            style={{ background: backdrop }}
            onPointerDown={(event) => {
              if (!(event.target as Element).closest("button")) setSelected(null);
            }}
            className="rounded-2xl border border-stone-200 p-6 dark:border-stone-800"
          >
            <div ref={stage} className="relative mx-auto aspect-square w-full max-w-[440px]">
              <Drawing svg={svg} className="size-full" />
              {toppings.map((topping) => {
                const across = Math.max(12, TOPPING_WIDTHS[topping.name] * topping.size + 3);
                return (
                  <button
                    key={topping.key}
                    type="button"
                    aria-label={`${toLabel(topping.name)}. Drag or use the arrow keys to move`}
                    aria-pressed={topping.key === selected}
                    onPointerDown={(event) => startDrag(event, topping)}
                    onClick={() => setSelected(topping.key)}
                    onKeyDown={(event) => handleKey(event, topping)}
                    style={{
                      left: `${((surface.cx + topping.across * surface.rx) / 128) * 100}%`,
                      top: `${((surface.cy + topping.back * surface.ry) / 128) * 100}%`,
                      width: `${(across / 128) * 100}%`,
                    }}
                    className={cn(
                      "absolute aspect-square -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-transparent outline-none active:cursor-grabbing",
                      topping.key === selected
                        ? "border-white shadow-[0_0_0_2px_var(--color-blue)]"
                        : "hover:border-white/80 focus-visible:border-white focus-visible:shadow-[0_0_0_2px_var(--color-blue)]"
                    )}
                  />
                );
              })}
            </div>
            <div className="mt-4 flex items-end justify-center gap-6">
              {sizes.map(({ size, svg: small }) => (
                <div key={size} style={{ width: size, height: size }}>
                  <Drawing svg={small} className="size-full" />
                </div>
              ))}
            </div>
          </div>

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

          <ul
            aria-live="polite"
            className="mt-4 space-y-1 text-sm text-amber-800 dark:text-amber-300"
          >
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </section>

        <aside aria-label="Dials" className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <DialRoot mode="inline" theme="system" productionEnabled />
          {active && (
            <ToppingDials
              key={active.key}
              panelId={`illustration-topping-${active.key}`}
              topping={active}
              onChange={(update) => change(active.key, update)}
            />
          )}
        </aside>
      </div>
    </main>
  );
}
