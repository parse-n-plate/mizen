"use client";

import { useMemo, useState } from "react";
import Shuffle from "@solar-icons/react/csr/video/Shuffle";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  SHELVES,
  STARTERS,
  TABS,
  drawDraft,
  type Draft,
  type Starter,
  type Tab,
} from "@/lib/illustration-maker";
import { shuffled } from "@/lib/illustration-random";
import { cn } from "@/lib/utils";
import { Annotator } from "./Annotator";
import { readDraft, writeDraft } from "./draft";
import { IconTile } from "./IconTile";
import { InfiniteGrid } from "./InfiniteGrid";
import type { AllMarks } from "./marks";
import { MarksMenu } from "./MarksMenu";
import { Drawing } from "./Picker";

const VIEW_KEY = "mizen-illustration-gallery";
type View = { random: boolean; infinite: boolean; annotate: boolean };

const mixed = () => shuffled(STARTERS, Math.random);

/** Every saved icon, under headings or in a random order. */
export function Gallery({
  drafts,
  marks,
  onMarks,
  onOpen,
}: {
  /** Changed illustrations to carry on with. */
  drafts: { id: Tab; draft: Draft; onOpen: () => void }[];
  marks: AllMarks;
  onMarks: (marks: AllMarks) => void;
  onOpen: (icon: Starter) => void;
}) {
  const [view, setView] = useState<View>(() => ({
    random: false,
    infinite: false,
    annotate: false,
    ...readDraft<View>(VIEW_KEY, () => {}),
  }));
  const [filter, setFilter] = useState<Tab | null>(null);
  const [order, setOrder] = useState(mixed);
  const marked = useMemo(() => new Set(Object.keys(marks)), [marks]);
  const change = (update: Partial<View>) => {
    const next = { ...view, ...update };
    setView(next);
    writeDraft(VIEW_KEY, next);
  };
  const icons = (view.random ? order : STARTERS).filter(({ group }) => !filter || group === filter);
  const shelves = SHELVES.filter(({ icons: [first] }) => !filter || first.group === filter);
  const [annotating, setAnnotating] = useState<Starter | null>(null);
  const pick = view.annotate ? setAnnotating : onOpen;
  // Goes through the icons in the order they are shown.
  const line = view.random || view.infinite ? icons : shelves.flatMap(({ icons: all }) => all);
  const at = annotating ? line.indexOf(annotating) : 0;
  const grid = (members: Starter[]) => (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 sm:grid-cols-[repeat(auto-fill,minmax(128px,1fr))]">
      {members.map((icon) => (
        <li key={icon.from} className="aspect-square">
          <IconTile named icon={icon} marked={marked.has(icon.from)} onOpen={() => pick(icon)} />
        </li>
      ))}
    </ul>
  );
  const open = drafts.filter(({ id }) => !filter || id === filter);

  return (
    <>
      {annotating && (
        <div className="fixed inset-0 z-40">
          <Annotator
            key={annotating.from}
            draft={annotating}
            marks={marks}
            onMarks={onMarks}
            onDone={() => setAnnotating(null)}
            steps={{
              at,
              of: line.length,
              onStep: (by) => setAnnotating(line[(at + by + line.length) % line.length]),
            }}
          />
        </div>
      )}
      {/* Stays in place underneath, so the grid is where it was left. */}
      <main
        inert={!!annotating}
        className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100"
      >
        <header className="mx-auto flex w-full max-w-[1160px] flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4 lg:px-6">
          <h1 className="sr-only">Illustration maker</h1>
          <div
            role="group"
            aria-label="Show"
            className="flex rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800"
          >
            {[{ id: null, label: "All" }, ...TABS].map(({ id, label }) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
                className={cn(
                  "h-8 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
                  filter === id
                    ? "bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-stone-100"
                    : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex min-h-9 flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium sm:ml-auto">
            <MarksMenu marks={marks} onMarks={onMarks} />
            <label className="flex items-center gap-2">
              <Switch
                checked={view.annotate}
                onCheckedChange={(annotate) => change({ annotate })}
              />
              Annotate
            </label>
            {view.random && (
              <Button size="sm" variant="outline" onClick={() => setOrder(mixed())}>
                <Shuffle aria-hidden />
                Shuffle
              </Button>
            )}
            <label className="flex items-center gap-2">
              <Switch
                checked={view.random}
                onCheckedChange={(random) => {
                  if (random) setOrder(mixed());
                  change({ random });
                }}
              />
              Random
            </label>
            <label className="flex items-center gap-2">
              <Switch
                checked={view.infinite}
                onCheckedChange={(infinite) => change({ infinite })}
              />
              Infinite grid
            </label>
          </div>
        </header>
        {view.infinite ? (
          <InfiniteGrid key={filter} icons={icons} marked={marked} onOpen={pick} />
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto">
            {open.length > 0 && (
              <section
                aria-label="Your drafts"
                className="mx-auto mb-4 flex max-w-[1160px] flex-wrap items-center gap-2 px-4 lg:px-6"
              >
                <h2 className="mr-1 font-sans text-sm font-medium text-stone-500 dark:text-stone-400">
                  Continue
                </h2>
                {open.map(({ id, draft, onOpen: resume }) => (
                  <Button key={id} variant="outline" onClick={resume} className="max-w-52 pl-2">
                    <Drawing
                      svg={drawDraft(`resume-${id}`, draft)}
                      className="size-6 shrink-0 [&>svg]:size-6!"
                    />
                    <span className="truncate">{draft.name || "Untitled"}</span>
                  </Button>
                ))}
              </section>
            )}
            {/* A random order has no use for headings. */}
            {view.random ? (
              <div className="mx-auto max-w-[1160px] px-4 pb-10 lg:px-6">{grid(icons)}</div>
            ) : (
              shelves.map(({ title, icons: members }) => (
                <section
                  key={title}
                  aria-label={title}
                  className="mx-auto max-w-[1160px] px-4 pb-6 last:pb-10 lg:px-6"
                >
                  <h2 className="sticky top-0 z-10 bg-white py-2 font-sans text-sm font-medium text-stone-500 dark:bg-stone-900 dark:text-stone-400">
                    {title}
                  </h2>
                  {grid(members)}
                </section>
              ))
            )}
          </div>
        )}
      </main>
    </>
  );
}
