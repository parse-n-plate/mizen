"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  PARTS,
  STARTERS,
  TABS,
  drawDraft,
  draftEntry,
  originalOf,
  partsOf,
  review,
  type Dish,
  type Draft,
  type Part,
  type Spec,
  type Tab,
} from "@/lib/illustration-maker";
import { randomDraft, randomPart } from "@/lib/illustration-random";
import { cn } from "@/lib/utils";
import { DishEditor } from "./DishEditor";
import { readDraft, writeDraft } from "./draft";
import { SpecEditor } from "./SpecEditor";
import { Workbench } from "./Workbench";

const FIRST: Record<Tab, string> = { dish: "ramen", food: "tomato", kitchen: "saucepan" };
/** Links from before the tabs were named after what they hold. */
const OLD_TABS: Record<string, Tab> = { tool: "kitchen", ingredient: "food", drawing: "food" };

const tabFromUrl = (): Tab => {
  const make = new URLSearchParams(location.search).get("make") ?? "";
  return TABS.find(({ id }) => id === make)?.id ?? OLD_TABS[make] ?? "dish";
};

const draftKey = (tab: Tab) => `mizen-illustration-draft-${tab}`;
// The key was used by an earlier version, so check the shape as well as the drawing.
const loadDraft = (tab: Tab): Draft =>
  readDraft<Draft>(draftKey(tab), (draft) => {
    if (typeof draft.name !== "string" || typeof draft.from !== "string") throw new Error();
    drawDraft("draft", draft);
  }) ?? STARTERS.find(({ from }) => from === FIRST[tab])!;

// Counts across tabs, so a panel never picks up values from an earlier one.
let sessions = 0;
const opened = (tab: Tab, { from, name, kind, data }: Draft) => ({
  tab,
  session: ++sessions,
  draft: { from, name, kind, data } as Draft,
});

export default function IllustrationMaker() {
  const [{ tab, session, draft }, setOpen] = useState(() => {
    const first = tabFromUrl();
    return opened(first, loadDraft(first));
  });
  const { kind, data } = draft;
  const [chosenPart, setPart] = useState<Part>("start");
  const parts = partsOf(kind);
  const part = parts.includes(chosenPart) ? chosenPart : "start";

  useEffect(() => writeDraft(draftKey(tab), draft), [tab, draft]);

  /** Ignores a late update from an editor that has since been replaced. */
  const update = (change: (draft: Draft) => Draft) =>
    setOpen((open) => (open.session === session ? { ...open, draft: change(open.draft) } : open));

  const draw = useCallback((id: string) => drawDraft(id, { kind, data } as Draft), [kind, data]);

  /** Changes one part, or makes a whole new illustration when none is given. */
  const randomize = (only?: Part) => {
    setOpen(
      opened(tab, only ? randomPart(draft, only, tab) : randomDraft(tab, Math.random, draft.from))
    );
    // One message is reused, so repeated presses do not pile up. Undo goes back one step.
    toast(only ? `${PARTS[only].label} randomized` : "Randomized", {
      id: "randomized",
      action: {
        label: "Undo",
        onClick: () => {
          setOpen(opened(tab, draft));
          history.replaceState(null, "", `?make=${tab}`);
        },
      },
    });
  };

  const tabs = (
    <div
      role="group"
      aria-label="What to make"
      className="flex rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800"
    >
      {TABS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={tab === id}
          onClick={() => {
            if (id === tab) return;
            setOpen(opened(id, loadDraft(id)));
            setPart("start");
            history.replaceState(null, "", `?make=${id}`);
          }}
          className={cn(
            "h-8 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
            tab === id
              ? "bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-stone-100"
              : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <Workbench
      tabs={tabs}
      tab={tab}
      parts={parts}
      part={part}
      onPart={setPart}
      from={draft.from}
      name={draft.name}
      notes={kind === "dish" ? review(data as Dish) : []}
      onName={(name) => update((current) => ({ ...current, name }))}
      draw={draw}
      entry={() => draftEntry(draft, tab)}
      onRandomize={randomize}
      onOpen={(starter) => setOpen(opened(tab, starter))}
    >
      {draft.kind === "dish" ? (
        <DishEditor
          key={session}
          session={session}
          start={draft.data}
          part={part}
          onPart={setPart}
          onChange={(dish) => update((current) => ({ ...current, data: dish }) as Draft)}
        />
      ) : (
        <SpecEditor
          key={session}
          session={session}
          kind={draft.kind}
          title={draft.name}
          spec={draft.data}
          base={(originalOf(draft.from)?.data ?? draft.data) as Spec}
          part={part}
          onChange={(change) =>
            update((current) => ({ ...current, data: change(current.data as Spec) }) as Draft)
          }
        />
      )}
    </Workbench>
  );
}
