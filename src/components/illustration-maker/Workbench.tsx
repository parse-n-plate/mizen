"use client";

import { useMemo, useState, type ReactNode } from "react";
import { DialRoot } from "dialkit";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FAMILY_LABELS, toId } from "@/lib/illustration-maker";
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

type Starter = { id: string; name: string; group: string; svg: string };

/** The page around an editor: starters, the drawing, its dials, and the export buttons. */
export function Workbench<T extends Starter>({
  tabs,
  name,
  onName,
  draw,
  entry,
  starters,
  onOpen,
  onDeselect,
  handles,
  children,
}: {
  tabs: ReactNode;
  name: string;
  onName: (name: string) => void;
  /** Draws the current illustration. Each copy on the page needs its own id. */
  draw: (id: string) => string;
  entry: () => string;
  starters: T[];
  onOpen: (starter: T) => void;
  onDeselect: () => void;
  handles: ReactNode;
  children: ReactNode;
}) {
  const [backdrop, setBackdrop] = useState(BACKDROPS[0].value);
  const id = toId(name);
  const svg = useMemo(() => draw(id), [draw, id]);
  const sizes = useMemo(
    () => [24, 48, 96].map((size) => ({ size, svg: draw(`${id}-at-${size}`) })),
    [draw, id]
  );
  const groups = [...new Set(starters.map(({ group }) => group))];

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
          {groups.map((group) => (
            <div key={group} className="mb-4">
              {group && (
                <h3 className="mb-2 text-xs text-stone-500 dark:text-stone-400">
                  {FAMILY_LABELS[group] ?? group}
                </h3>
              )}
              <div className="grid grid-cols-4 gap-2 lg:grid-cols-2">
                {starters
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      title={item.name}
                      aria-label={`Start from ${item.name}`}
                      onClick={() => onOpen(item)}
                      className="rounded-xl border border-stone-200 bg-white p-2 outline-none hover:border-stone-400 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-600"
                    >
                      <Drawing svg={item.svg} className="mx-auto aspect-square max-w-20" />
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

          {children}
        </section>

        <aside aria-label="Dials" className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <DialRoot mode="inline" theme="system" productionEnabled />
        </aside>
      </div>
    </main>
  );
}
