"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DialRoot } from "dialkit";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import UndoLeftRound from "@solar-icons/react/csr/arrows-action/UndoLeftRound";
import Tuning from "@solar-icons/react/csr/settings/Tuning2";
import Shuffle from "@solar-icons/react/csr/video/Shuffle";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PARTS,
  drawDraft,
  toId,
  variantsOf,
  type Part,
  type Starter,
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

/** The versions an icon comes in, such as the forms of an egg. */
function VariantPicker({ from, onOpen }: { from: string; onOpen: (starter: Starter) => void }) {
  return (
    <Section title="Variant">
      <Tiles>
        {variantsOf(from).map((item) => (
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
  );
}

/** Text to paste into the source is only useful to whoever is working on the set. */
const forDevelopers = process.env.NODE_ENV === "development";

/** The page around an editor: the drawing fills the space, with its parts in a panel beside it. */
export function Workbench({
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
  onUndo,
  onClose,
  children,
}: {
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
  /** Left out when there is nothing to undo. */
  onUndo?: () => void;
  /** Goes back to every saved icon. */
  onClose: () => void;
  /** The editor for the open illustration. It shows nothing of its own for variants. */
  children: ReactNode;
}) {
  const [backdrop, setBackdrop] = useState(BACKDROPS[0].value);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [tuning, setTuning] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const id = toId(name);
  const svg = useMemo(() => draw(id), [draw, id]);
  const drawSmall = useDeferredValue(draw);
  const sizes = useMemo(
    () => [24, 48].map((size) => ({ size, svg: drawSmall(`${id}-at-${size}`) })),
    [drawSmall, id]
  );

  // Each part starts from its top.
  useEffect(() => {
    panel.current?.scrollTo(0, 0);
  }, [part, tuning]);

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
    <main className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">
      <header className="flex h-14 shrink-0 items-center gap-2 px-2 lg:px-3">
        <h1 className="sr-only">Illustration maker</h1>
        <Button variant="ghost" onClick={onClose} aria-label="All icons" className="max-sm:px-2.5">
          <AltArrowLeft aria-hidden />
          <span className="max-sm:hidden">All icons</span>
        </Button>
        <input
          aria-label="Name"
          value={name}
          placeholder="Untitled"
          spellCheck={false}
          onChange={(event) => onName(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          className="h-9 min-w-0 max-w-72 flex-1 truncate rounded-lg bg-transparent px-2 text-base font-medium outline-none hover:bg-stone-100 focus:bg-stone-100 focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] sm:text-sm dark:hover:bg-stone-800 dark:focus:bg-stone-800"
        />
        <Button
          size="icon"
          variant="ghost"
          className="ml-auto"
          title="Undo"
          aria-label="Undo"
          // Stays focusable, so repeated presses do not lose their place at the last step.
          aria-disabled={!onUndo}
          onClick={onUndo}
        >
          <UndoLeftRound aria-hidden className={cn(!onUndo && "opacity-35")} />
        </Button>
        <Button variant="ghost" className="max-sm:px-2.5" onClick={() => onRandomize()}>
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
            {forDevelopers && (
              <DropdownMenuItem onSelect={() => copy(entry(), "Catalog entry copied")}>
                Copy catalog entry
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          aria-label="Drawing"
          style={{ background: backdrop }}
          className="relative mx-2 h-[42%] shrink-0 overflow-hidden rounded-2xl ring-1 ring-inset ring-black/5 lg:mb-3 lg:ml-3 lg:mr-0 lg:h-auto lg:flex-1 dark:ring-white/10"
        >
          <div className="@container-size absolute inset-x-4 bottom-12 top-4 flex items-center justify-center lg:inset-x-10 lg:bottom-16 lg:top-10">
            <div className="relative size-[min(100cqw,100cqh,640px)]">
              <Drawing svg={svg} className="size-full" />
              <div ref={setSlot} className="absolute inset-0" />
            </div>
          </div>

          <div role="group" aria-label="Background" className="absolute bottom-2 left-2 flex">
            {BACKDROPS.map((option) => (
              <button
                key={option.name}
                type="button"
                title={option.name}
                aria-label={option.name}
                aria-pressed={backdrop === option.value}
                onClick={() => setBackdrop(option.value)}
                className="flex size-9 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]"
              >
                <span
                  style={{ background: option.value }}
                  className={cn(
                    "size-4 rounded-full border border-stone-400",
                    backdrop === option.value &&
                      "outline-2 outline-offset-2 outline-[var(--color-blue)]"
                  )}
                />
              </button>
            ))}
          </div>
          <div className="absolute bottom-3 right-4 flex items-end gap-3">
            {sizes.map(({ size, svg: small }) => (
              <div
                key={size}
                style={{ width: size, height: size }}
                className={cn(size > 24 && "max-lg:hidden")}
              >
                <Drawing svg={small} className="size-full" />
              </div>
            ))}
          </div>
          <ul
            aria-live="polite"
            className="pointer-events-none absolute inset-x-3 top-3 flex flex-col items-center gap-1.5"
          >
            {notes.map((note) => (
              <li
                key={note}
                className="rounded-lg bg-amber-100 px-3 py-1.5 text-center text-xs font-medium text-amber-900"
              >
                {note}
              </li>
            ))}
          </ul>
        </section>

        <div className="flex min-h-0 flex-1 flex-col lg:w-[360px] lg:flex-none">
          <div
            role="group"
            aria-label="Parts"
            className="flex shrink-0 gap-1 px-2 pt-2 lg:px-4 lg:pt-0"
          >
            {parts.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={!tuning && item === part}
                onClick={() => {
                  setTuning(false);
                  onPart(item);
                }}
                className={cn(
                  "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
                  !tuning && item === part
                    ? "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                    : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/assets/illustrations/${PARTS[item].icon}.svg`}
                  alt=""
                  className="size-7 object-contain"
                />
                {PARTS[item].label}
              </button>
            ))}
          </div>

          <div ref={panel} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
            <div hidden={tuning}>
              {part === "variant" && <VariantPicker from={from} onOpen={onOpen} />}
              <StageSlot value={slot}>{children}</StageSlot>
            </div>
            <div id="fine-tune" hidden={!tuning}>
              <DialRoot mode="inline" theme="system" productionEnabled />
            </div>
          </div>

          <footer className="flex shrink-0 items-center gap-1 border-t border-black/5 px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] dark:border-white/10">
            {part !== "variant" && !tuning && (
              <Button size="sm" variant="ghost" onClick={() => onRandomize(part)}>
                <Shuffle aria-hidden />
                Randomize {PARTS[part].label.toLowerCase()}
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              aria-expanded={tuning}
              aria-controls="fine-tune"
              onClick={() => setTuning(!tuning)}
            >
              <Tuning aria-hidden />
              {tuning ? "Done" : "Fine-tune"}
            </Button>
          </footer>
        </div>
      </div>
    </main>
  );
}
