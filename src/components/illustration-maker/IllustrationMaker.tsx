"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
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
  type Starter,
  type Tab,
} from "@/lib/illustration-maker";
import { randomPart } from "@/lib/illustration-random";
import { Annotator } from "./Annotator";
import { DishEditor } from "./DishEditor";
import { readDraft, writeDraft } from "./draft";
import { Gallery } from "./Gallery";
import { PAGES, type Page } from "./MakerHeader";
import { marksKey, readMarks } from "./marks";
import { Review } from "./Review";
import { Scenarios } from "./scenarios/Scenarios";
import { useSavedNotes } from "./use-saved-notes";
import { SpecEditor } from "./SpecEditor";
import { useUndo } from "./useUndo";
import { Workbench } from "./Workbench";

const FIRST: Record<Tab, string> = { dish: "ramen", food: "tomato", kitchen: "saucepan" };
/** Links from before the tabs were named after what they hold. */
const OLD_TABS: Record<string, Tab> = { tool: "kitchen", ingredient: "food", drawing: "food" };

const tabFromUrl = (): Tab => {
  const make = new URLSearchParams(location.search).get("make") ?? "";
  return TABS.find(({ id }) => id === make)?.id ?? OLD_TABS[make] ?? "dish";
};

/** Links without an illustration open one of the pages. */
const pageFromUrl = (): Page | null => {
  const params = new URLSearchParams(location.search);
  if (params.has("make")) return null;
  return PAGES.find(({ id }) => id === params.get("page"))?.id ?? "icons";
};

const draftKey = (tab: Tab) => `mizen-illustration-draft-${tab}`;
// The key was used by an earlier version, so check the shape as well as the drawing.
const loadDraft = (tab: Tab): Draft =>
  readDraft<Draft>(draftKey(tab), (draft) => {
    if (typeof draft.name !== "string" || typeof draft.from !== "string") throw new Error();
    drawDraft("draft", draft);
  }) ?? STARTERS.find(({ from }) => from === FIRST[tab])!;

/** Whether a draft would be lost by opening something else in its place. */
const edited = (draft: Draft) => {
  const original = originalOf(draft.from);
  return (
    !original ||
    original.name !== draft.name ||
    drawDraft("draft", original) !== drawDraft("draft", draft)
  );
};

// Counts across tabs, so an editor never picks up values from an earlier one.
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
  /** Null while an illustration is being edited. */
  const [page, setPage] = useState(pageFromUrl);
  const [annotating, setAnnotating] = useState(false);
  const [marks, setMarks] = useState(readMarks);
  useSavedNotes(marks);
  const [chosenPart, setPart] = useState<Part | null>(null);
  const parts = partsOf(kind, draft.from);
  const part = chosenPart && parts.includes(chosenPart) ? chosenPart : parts[0];

  useEffect(() => writeDraft(draftKey(tab), draft), [tab, draft]);

  useEffect(() => {
    const follow = () => {
      setPage(pageFromUrl());
      setAnnotating(false);
      if (pageFromUrl()) return;
      const next = tabFromUrl();
      setOpen(opened(next, loadDraft(next)));
    };
    addEventListener("popstate", follow);
    return () => removeEventListener("popstate", follow);
  }, []);

  const { undo, canUndo } = useUndo(
    draft,
    `${tab}-${page}`,
    (earlier) => setOpen(opened(tab, earlier)),
    annotating || !!page
  );

  /** Shows a draft in the editor. Back returns to the page it was opened from. */
  const edit = (next: Tab, nextDraft: Draft) => {
    setOpen(opened(next, nextDraft));
    history[page ? "pushState" : "replaceState"](null, "", `?make=${next}`);
    setPage(null);
    setAnnotating(false);
  };

  const openIcon = (icon: Starter) => {
    const previous = loadDraft(icon.group);
    edit(icon.group, icon);
    setPart(null);
    if (!edited(previous)) return;
    toast(`Replaced your ${previous.name || "untitled"} draft`, {
      id: "replaced",
      action: {
        label: "Undo",
        onClick: () => {
          setOpen(opened(icon.group, previous));
          setPage(null);
          history.replaceState(null, "", `?make=${icon.group}`);
        },
      },
    });
  };

  /** Ignores a late update from an editor that has since been replaced. */
  const update = (change: (draft: Draft) => Draft) =>
    setOpen((open) => (open.session === session ? { ...open, draft: change(open.draft) } : open));

  const draw = useCallback((id: string) => drawDraft(id, { kind, data } as Draft), [kind, data]);

  const openPage = (next: Page) => {
    history.pushState(null, "", next === "icons" ? location.pathname : `?page=${next}`);
    setPage(next);
    setAnnotating(false);
  };
  const close = () => openPage("icons");

  if (page === "review") return <Review onPage={openPage} onOpen={openIcon} />;
  if (page === "scenarios") return <Scenarios onPage={openPage} />;
  if (page) {
    // Only drafts with changes are worth coming back to.
    const drafts = TABS.map(({ id }) => ({ id, draft: loadDraft(id) }))
      .filter((item) => edited(item.draft))
      .map((item) => ({
        ...item,
        onOpen: () => {
          edit(item.id, item.draft);
          setPart(null);
        },
      }));
    return (
      <Gallery
        drafts={drafts}
        marks={marks}
        onMarks={setMarks}
        onOpen={openIcon}
        onPage={openPage}
      />
    );
  }

  if (annotating) {
    return (
      <main>
        <Annotator
          draft={draft}
          marks={marks}
          onMarks={setMarks}
          onDone={() => setAnnotating(false)}
          onHome={close}
        />
      </main>
    );
  }

  return (
    <Workbench
      onClose={close}
      draft={draft}
      parts={parts}
      part={part}
      onPart={setPart}
      annotated={marksKey(draft) in marks}
      onAnnotate={() => setAnnotating(true)}
      notes={kind === "dish" ? review(data as Dish) : []}
      onName={(name) => update((current) => ({ ...current, name }))}
      draw={draw}
      entry={() => draftEntry(draft, tab)}
      onRandomize={(only) => setOpen(opened(tab, randomPart(draft, only, tab)))}
      onUndo={canUndo ? undo : undefined}
      onOpen={(starter) => setOpen(opened(tab, starter))}
    >
      {draft.kind === "dish" ? (
        <DishEditor
          key={session}
          start={draft.data}
          part={part}
          onPart={setPart}
          onChange={(dish) => update((current) => ({ ...current, data: dish }) as Draft)}
        />
      ) : (
        <SpecEditor
          key={session}
          kind={draft.kind}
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
