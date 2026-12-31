"use client";

import { useMemo, useState } from "react";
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
import { Annotator } from "./Annotator";
import { readDraft, writeDraft } from "./draft";
import { IconTile } from "./IconTile";
import { InfiniteGrid } from "./InfiniteGrid";
import type { AllMarks } from "./marks";
import { MakerHeader, type Page } from "./MakerHeader";
import { MarksMenu } from "./MarksMenu";
import { Drawing } from "./Picker";
import { Segments } from "./Segments";

const VIEW_KEY = "mizen-illustration-gallery";
type View = { infinite: boolean; annotate: boolean };

/** Every saved icon, under headings or on an endless grid. */
export function Gallery({
  drafts,
  marks,
  onMarks,
  onOpen,
  onPage,
}: {
  /** Changed illustrations to carry on with. */
  drafts: { id: Tab; draft: Draft; onOpen: () => void }[];
  marks: AllMarks;
  onMarks: (marks: AllMarks) => void;
  onOpen: (icon: Starter) => void;
  onPage: (page: Page) => void;
}) {
  const [view, setView] = useState<View>(() => ({
    infinite: false,
    annotate: false,
    ...readDraft<View>(VIEW_KEY, () => {}),
  }));
  const [filter, setFilter] = useState<Tab | null>(null);
  const marked = useMemo(() => new Set(Object.keys(marks)), [marks]);
  const change = (update: Partial<View>) => {
    const next = { ...view, ...update };
    setView(next);
    writeDraft(VIEW_KEY, next);
  };
  const icons = STARTERS.filter(({ group }) => !filter || group === filter);
  const shelves = SHELVES.filter(({ icons: [first] }) => !filter || first.group === filter);
  const [annotating, setAnnotating] = useState<Starter | null>(null);
  const pick = view.annotate ? setAnnotating : onOpen;
  // Goes through the icons in the order they are shown.
  const line = view.infinite ? icons : shelves.flatMap(({ icons: all }) => all);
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
        <MakerHeader page="icons" onPage={onPage}>
          <MarksMenu marks={marks} onMarks={onMarks} />
          <label className="flex items-center gap-2">
            <Switch checked={view.annotate} onCheckedChange={(annotate) => change({ annotate })} />
            Annotate
          </label>
          <label className="flex items-center gap-2">
            <Switch checked={view.infinite} onCheckedChange={(infinite) => change({ infinite })} />
            Infinite grid
          </label>
        </MakerHeader>
        <div className="mx-auto w-full max-w-[1160px] px-4 pb-3 pt-1 lg:px-6">
          <Segments
            label="Show"
            value={filter}
            options={[
              { value: null, label: "All" },
              ...TABS.map(({ id, label }) => ({ value: id, label })),
            ]}
            onPick={setFilter}
          />
        </div>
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
            {shelves.map(({ title, icons: members }) => (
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
            ))}
          </div>
        )}
      </main>
    </>
  );
}
