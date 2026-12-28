"use client";

import { useMemo, useState, type ReactNode } from "react";
import { DialRoot } from "dialkit";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  drawDraft,
  tilesFor,
  toId,
  variantsOf,
  type Starter,
  type Tab,
} from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";

const BACKDROPS = [
  { name: "White", value: "#ffffff" },
  { name: "Dark", value: "#1c1917" },
  { name: "Sky", value: "#cfe8ff" },
];

const Drawing = ({ svg, className }: { svg: string; className?: string }) => (
  <div
    aria-hidden
    className={cn("[&>svg]:block [&>svg]:size-full", className)}
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

/** Shows the drawing with an editor's handles on it. `onDeselect` runs on a press beside them. */
export type Stage = (handles: ReactNode, onDeselect: () => void) => ReactNode;

/** Tiles are drawn once per tab. */
const tileCache = new Map<Tab, (ReturnType<typeof tilesFor>[number] & { svg: string })[]>();
const tilesOf = (tab: Tab) => {
  if (!tileCache.has(tab)) {
    tileCache.set(
      tab,
      tilesFor(tab).map((tile) => ({
        ...tile,
        svg: drawDraft(`starter-${tile.starter.from}`, tile.starter),
      }))
    );
  }
  return tileCache.get(tab)!;
};

/** The page around an editor: starters, the drawing, its dials, and the export buttons. */
export function Workbench({
  tabs,
  tab,
  from,
  name,
  onName,
  draw,
  entry,
  onOpen,
  children,
}: {
  tabs: ReactNode;
  tab: Tab;
  /** The approved illustration this one started as. */
  from: string;
  name: string;
  onName: (name: string) => void;
  /** Draws the current illustration. Each copy on the page needs its own id. */
  draw: (id: string) => string;
  entry: () => string;
  onOpen: (starter: Starter) => void;
  children: (stage: Stage) => ReactNode;
}) {
  const [backdrop, setBackdrop] = useState(BACKDROPS[0].value);
  const id = toId(name);
  const svg = useMemo(() => draw(id), [draw, id]);
  const sizes = useMemo(
    () => [24, 48, 96].map((size) => ({ size, svg: draw(`${id}-at-${size}`) })),
    [draw, id]
  );
  const tiles = tilesOf(tab);
  const headings = [...new Set(tiles.map(({ heading }) => heading))];
  const variants = variantsOf(from);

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

  const stage: Stage = (handles, onDeselect) => (
    <div
      style={{ background: backdrop }}
      onPointerDown={(event) => {
        if (!(event.target as Element).closest("button")) onDeselect();
      }}
      className="rounded-2xl border border-stone-200 p-6 dark:border-stone-800"
    >
      <div className="relative mx-auto aspect-square w-full max-w-[440px]">
        <Drawing svg={svg} className="size-full" />
        {handles}
      </div>
      <div className="mt-4 flex items-end justify-center gap-6">
        {sizes.map(({ size, svg: small }) => (
          <div key={size} style={{ width: size, height: size }}>
            <Drawing svg={small} className="size-full" />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <main className="min-h-dvh bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <header className="flex flex-wrap items-center gap-3 border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-950 lg:px-6">
        <h1 className="text-base font-semibold">Illustration maker</h1>
        <div className="mr-auto">{tabs}</div>
        <Button variant="ghost" onClick={() => copy(svg, "SVG copied")}>
          Copy SVG
        </Button>
        <Button variant="outline" onClick={download}>
          Download SVG
        </Button>
        <Button onClick={() => copy(entry(), "Catalog entry copied")}>Copy catalog entry</Button>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 p-4 lg:grid-cols-[184px_minmax(0,1fr)_300px] lg:p-6">
        <section aria-labelledby="starters" className="min-w-0 max-lg:order-last">
          <h2 id="starters" className="mb-2 text-sm font-medium">
            Start from
          </h2>
          {headings.map((heading) => (
            <div key={heading} className="mb-4">
              {heading && (
                <h3 className="mb-2 text-xs text-stone-500 dark:text-stone-400">{heading}</h3>
              )}
              <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
                {tiles
                  .filter((tile) => tile.heading === heading)
                  .map(({ starter, label, count, svg: tile }) => (
                    <button
                      key={starter.from}
                      type="button"
                      title={label}
                      aria-label={`Start from ${label}${count ? `, ${count} variants` : ""}`}
                      onClick={() => onOpen(starter)}
                      className="relative rounded-xl border border-stone-200 bg-white p-2 outline-none hover:border-stone-400 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-600"
                    >
                      <Drawing svg={tile} className="mx-auto aspect-square max-w-20" />
                      {count > 0 && (
                        <span
                          aria-hidden
                          className="absolute right-1 top-1 min-w-5 rounded-full bg-stone-100 px-1.5 text-center text-xs leading-5 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          ))}
        </section>

        <section aria-label="Drawing" className="min-w-0">
          <div className="mb-3 flex items-center gap-3">
            <Input
              aria-label="Name"
              value={name}
              onChange={(event) => onName(event.target.value)}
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

          {variants.length > 0 && (
            <div role="group" aria-label="Variant" className="mb-3 flex flex-wrap gap-2">
              {variants.map((item) => (
                <Button
                  key={item.from}
                  size="sm"
                  variant={item.from === from ? "default" : "outline"}
                  aria-pressed={item.from === from}
                  onClick={() => onOpen(item)}
                >
                  {item.variant}
                </Button>
              ))}
            </div>
          )}

          {children(stage)}
        </section>

        <aside aria-label="Dials" className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <DialRoot mode="inline" theme="system" productionEnabled />
        </aside>
      </div>
    </main>
  );
}
