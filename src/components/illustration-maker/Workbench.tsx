"use client";

import { useDeferredValue, useMemo, useState, type ReactNode } from "react";
import { DialRoot } from "dialkit";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import Shuffle from "@solar-icons/react/csr/video/Shuffle";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  PARTS,
  drawDraft,
  tilesFor,
  toId,
  variantsOf,
  type Part,
  type Starter,
  type Tab,
} from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";
import { Drawing, Section, Tile, Tiles } from "./Picker";
import { StageSlot } from "./Stage";

const BACKDROPS = [
  { name: "White", value: "#ffffff" },
  { name: "Dark", value: "#1c1917" },
  { name: "Sky", value: "#cfe8ff" },
];

const drawings = new Map<string, string>();
/** Approved illustrations never change while the page is open, so each is drawn once. */
const drawStarter = (starter: Starter) => {
  const { from } = starter;
  if (!drawings.has(from)) drawings.set(from, drawDraft(`starter-${from}`, starter));
  return drawings.get(from)!;
};

/** The first part: approved illustrations to start from, and the variants of the open one. */
function StartPicker({
  tab,
  from,
  onOpen,
}: {
  tab: Tab;
  from: string;
  onOpen: (starter: Starter) => void;
}) {
  const tiles = tilesFor(tab);
  const headings = [...new Set(tiles.map(({ heading }) => heading))];
  const variants = variantsOf(from);
  return (
    <>
      {variants.length > 0 && (
        <Section title="Variant">
          <Tiles>
            {variants.map((item) => (
              <Tile
                key={item.from}
                label={item.variant!}
                name={`Variant: ${item.variant}`}
                svg={drawStarter(item)}
                selected={item.from === from}
                onPick={() => onOpen(item)}
              />
            ))}
          </Tiles>
        </Section>
      )}
      {headings.map((heading) => (
        <Section key={heading} title={heading || "Start from"}>
          <Tiles>
            {tiles
              .filter((tile) => tile.heading === heading)
              .map(({ starter, label, count }) => (
                <Tile
                  key={starter.from}
                  label={label}
                  name={`Start from ${label}${count ? `, ${count} variants` : ""}`}
                  svg={drawStarter(starter)}
                  badge={count}
                  selected={
                    starter.from === from || variants.some((item) => item.from === starter.from)
                  }
                  onPick={() => onOpen(starter)}
                />
              ))}
          </Tiles>
        </Section>
      ))}
    </>
  );
}

/** The page around an editor: the drawing on one side, and its parts to pick from on the other. */
export function Workbench({
  tabs,
  tab,
  parts,
  part,
  onPart,
  from,
  name,
  notes,
  onName,
  draw,
  entry,
  onOpen,
  onRandomize,
  children,
}: {
  tabs: ReactNode;
  tab: Tab;
  parts: Part[];
  part: Part;
  onPart: (part: Part) => void;
  /** The approved illustration this one started as. */
  from: string;
  name: string;
  notes: string[];
  onName: (name: string) => void;
  /** Draws the current illustration. Each copy on the page needs its own id. */
  draw: (id: string) => string;
  entry: () => string;
  onOpen: (starter: Starter) => void;
  /** Randomizes one part, or everything when none is given. */
  onRandomize: (part?: Part) => void;
  /** The editor for the open illustration. It shows nothing of its own on the first part. */
  children: ReactNode;
}) {
  const [backdrop, setBackdrop] = useState(BACKDROPS[0].value);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [tuning, setTuning] = useState(false);
  const id = toId(name);
  const svg = useMemo(() => draw(id), [draw, id]);
  const drawSmall = useDeferredValue(draw);
  const sizes = useMemo(
    () => [24, 48].map((size) => ({ size, svg: drawSmall(`${id}-at-${size}`) })),
    [drawSmall, id]
  );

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
      <header className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-3 px-4 py-4 lg:px-6">
        <h1 className="sr-only">Illustration maker</h1>
        {tabs}
        <Button variant="outline" className="ml-auto" onClick={() => onRandomize()}>
          <Shuffle aria-hidden />
          <span className="max-sm:sr-only">Randomize</span>
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="primary-blue">
              Export
              <AltArrowDown aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={download}>Download SVG</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => copy(svg, "SVG copied")}>Copy SVG</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => copy(entry(), "Catalog entry copied")}>
              Copy catalog entry
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="mx-auto grid max-w-[1160px] items-start gap-4 px-4 pb-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:px-6">
        <div className="min-w-0 lg:sticky lg:top-4">
          <section
            aria-label="Drawing"
            style={{ background: backdrop }}
            className="relative rounded-2xl border-2 border-stone-200 p-4 dark:border-stone-800"
          >
            <div className="flex items-center gap-2">
              <Input
                aria-label="Name"
                value={name}
                onChange={(event) => onName(event.target.value)}
                className="max-w-56 bg-white dark:bg-stone-900"
              />
              <div role="group" aria-label="Background" className="ml-auto flex">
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
                        "size-5 rounded-full border border-stone-400",
                        backdrop === option.value &&
                          "outline-2 outline-offset-2 outline-[var(--color-blue)]"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="relative mx-auto my-4 aspect-square w-full max-w-[250px] lg:max-w-[400px]">
              <Drawing svg={svg} className="size-full" />
              <div ref={setSlot} className="absolute inset-0" />
            </div>
            <div className="absolute bottom-4 right-4 flex items-end gap-3">
              {sizes.map(({ size, svg: small }) => (
                <div key={size} style={{ width: size, height: size }}>
                  <Drawing svg={small} className="size-full" />
                </div>
              ))}
            </div>
          </section>

          <ul aria-live="polite" className="text-sm text-amber-800 dark:text-amber-300">
            {notes.map((note) => (
              <li key={note} className="mt-3">
                {note}
              </li>
            ))}
          </ul>

          <div className="mt-3">
            <button
              type="button"
              aria-expanded={tuning}
              aria-controls="fine-tune"
              onClick={() => setTuning(!tuning)}
              className="flex h-11 w-full items-center justify-between rounded-xl border-2 border-stone-200 bg-white px-4 text-sm font-medium outline-none hover:bg-stone-50 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] dark:border-stone-800 dark:bg-stone-900 dark:hover:bg-stone-800"
            >
              Fine-tune with dials
              <AltArrowDown aria-hidden className={cn("size-4", tuning && "rotate-180")} />
            </button>
            <div id="fine-tune" hidden={!tuning} className="mt-2">
              <DialRoot mode="inline" theme="system" productionEnabled />
            </div>
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border-2 border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <div
            role="group"
            aria-label="Parts"
            className="flex overflow-x-auto border-b-2 border-stone-200 dark:border-stone-800"
          >
            {parts.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === part}
                onClick={() => onPart(item)}
                className={cn(
                  "-mb-0.5 flex min-w-16 flex-1 flex-col items-center gap-1 border-b-4 px-2 pb-2 pt-3 text-xs font-medium outline-none focus-visible:bg-stone-100 dark:focus-visible:bg-stone-800",
                  item === part
                    ? "border-[var(--color-blue)] text-sky-700 dark:text-sky-300"
                    : "border-transparent text-stone-600 hover:bg-stone-50 dark:text-stone-300 dark:hover:bg-stone-800"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/assets/illustrations/${PARTS[item].icon}.svg`}
                  alt=""
                  className="size-8 object-contain"
                />
                {PARTS[item].label}
              </button>
            ))}
          </div>
          <div className="p-4 lg:p-5">
            {part === "start" && <StartPicker tab={tab} from={from} onOpen={onOpen} />}
            {part !== "start" && (
              <Button
                size="sm"
                variant="outline"
                className="mb-5"
                onClick={() => onRandomize(part)}
              >
                <Shuffle aria-hidden />
                Randomize {PARTS[part].label.toLowerCase()}
              </Button>
            )}
            <StageSlot value={slot}>{children}</StageSlot>
          </div>
        </div>
      </div>
    </main>
  );
}
