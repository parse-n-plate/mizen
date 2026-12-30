"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { toast } from "sonner";
import UndoLeftRound from "@solar-icons/react/csr/arrows-action/UndoLeftRound";
import Pen from "@solar-icons/react/csr/messages/Pen2";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { Starter } from "@/lib/illustration-maker";
import {
  editsText,
  reviewItems,
  statusOf,
  type Item,
  type Review as Choice,
  type Status,
  type Verdict,
} from "@/lib/illustration-review";
import { cn } from "@/lib/utils";
import { readDraft, writeDraft } from "./draft";
import { ALL, FilterMenu } from "./FilterMenu";
import { MakerHeader, type Page } from "./MakerHeader";
import { Segments } from "./Segments";
import { copyText } from "./share";
import { CardBelow, SwipeCard } from "./SwipeCard";
import { isTyping } from "./typing";
import { useReviews } from "./use-reviews";

const FILTER_KEY = "mizen-illustration-review";
type Filter = { batch: string; section: string; status: Status };

const STATUSES: { value: Status; label: string; empty: string }[] = [
  { value: "todo", label: "To review", empty: "Nothing left to review here." },
  { value: "edit", label: "To edit", empty: "Nothing is marked to edit here." },
  { value: "accept", label: "Accepted", empty: "Nothing is accepted here yet." },
];

const counts = (items: Item[], key: "batch" | "section") => {
  const found = new Map<string, number>();
  for (const item of items) found.set(item[key], (found.get(item[key]) ?? 0) + 1);
  return [...found].map(([name, count]) => ({ name, count }));
};

/** Goes through the icons one at a time, to accept each one or say what to change. */
export function Review({
  onPage,
  onOpen,
}: {
  onPage: (page: Page) => void;
  onOpen: (icon: Starter) => void;
}) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Filter>(() => ({
    batch: ALL,
    section: ALL,
    status: "todo",
    ...readDraft<Filter>(FILTER_KEY, () => {}),
  }));
  const [chosen, setChosen] = useState<string | null>(null);
  const [left, setLeft] = useState<Verdict | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [past, setPast] = useState<{ id: string; before: Choice | null }[]>([]);
  const { reviews, save } = useReviews((unsaved) => {
    if (!unsaved) return setFailed(true);
    // Goes back to it, so it is not missed.
    setChosen(unsaved);
    setPast((steps) => steps.filter(({ id }) => id !== unsaved));
    toast.error("That choice wasn't saved. Try it again.", { id: "review" });
  });
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let gone = false;
    reviewItems().then(
      (all) => !gone && setItems(all),
      () => !gone && setFailed(true)
    );
    return () => {
      gone = true;
    };
  }, []);

  const narrow = (change: Partial<Filter>) => {
    const next = { ...filter, ...change };
    setFilter(next);
    writeDraft(FILTER_KEY, next);
    setChosen(null);
    setLeft(null);
  };

  // Nothing is shown before the choices are known, or reviewed icons would look new.
  const loading = !items || !reviews;
  const all = loading ? [] : items;
  const known = reviews ?? {};
  const batch = all.filter((item) => !filter.batch || item.batch === filter.batch);
  const scope = batch.filter((item) => !filter.section || item.section === filter.section);
  const queue = scope.filter((item) => statusOf(item, known) === filter.status);
  const at = Math.max(
    0,
    queue.findIndex(({ id }) => id === chosen)
  );
  const item: Item | undefined = queue[at];
  const next = queue.length > 1 ? queue[(at + 1) % queue.length] : undefined;
  const earlier = item && known[item.id];
  const note = item
    ? (notes[item.id] ?? (statusOf(item, known) === "edit" ? (earlier?.note ?? "") : ""))
    : "";
  const status = STATUSES.find(({ value }) => value === filter.status)!;

  const decide = (verdict: Verdict) => {
    if (!item) return;
    setLeft(verdict);
    setPast([...past, { id: item.id, before: earlier ?? null }]);
    setChosen(next?.id ?? null);
    save(item.id, {
      verdict,
      note: verdict === "edit" ? note.trim() : "",
      version: item.version,
      at: new Date().toISOString(),
    });
  };

  const undo = () => {
    const last = past.at(-1);
    const back = last && all.find(({ id }) => id === last.id);
    if (!back) return;
    setPast(past.slice(0, -1));
    save(last.id, last.before);
    // Shows it again, wherever it is now.
    const inScope = scope.includes(back);
    const at = statusOf(back, last.before ? { [last.id]: last.before } : {});
    narrow({ status: at, ...(!inScope && { batch: ALL, section: ALL }) });
    setChosen(last.id);
  };

  const press = (event: KeyboardEvent) => {
    if (isTyping(event) || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowRight") decide("accept");
    else if (event.key === "ArrowLeft") decide("edit");
    else if (event.key === "z") undo();
    else if (event.key === "n") {
      event.preventDefault();
      field.current?.focus();
    }
  };
  const pressed = useRef(press);
  useEffect(() => {
    pressed.current = press;
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => pressed.current(event);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  const edits = editsText(scope, known);

  return (
    <main className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">
      <MakerHeader page="review" onPage={onPage}>
        <div className="flex flex-wrap items-center gap-2">
          <FilterMenu
            label="Batch"
            all="All batches"
            value={filter.batch}
            options={counts(all, "batch")}
            onPick={(value) => narrow({ batch: value, section: ALL })}
          />
          <FilterMenu
            label="Section"
            all="All sections"
            value={filter.section}
            options={counts(batch, "section")}
            onPick={(value) => narrow({ section: value })}
          />
          <Button
            variant="outline"
            size="sm"
            disabled={!edits}
            onClick={() => copyText(edits, "Notes copied. Paste them into the chat.")}
          >
            Copy notes
          </Button>
        </div>
      </MakerHeader>

      <div className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto lg:flex-row">
        <section
          aria-label="Icon to review"
          className="relative mx-2 flex shrink-0 flex-col items-center justify-center gap-7 overflow-hidden rounded-2xl bg-stone-100 px-4 py-6 lg:mb-3 lg:ml-3 lg:mr-0 lg:min-h-0 lg:flex-1 dark:bg-stone-950"
        >
          {item && (
            <Button
              size="sm"
              variant="ghost"
              className="hover:bg-stone-200/70 lg:absolute lg:right-3 lg:top-3 max-lg:-my-2 max-lg:self-end"
              onClick={() => onOpen(item.icon)}
            >
              <Pen aria-hidden />
              Open in editor
            </Button>
          )}
          <div className="relative w-full max-w-[420px] max-lg:h-[340px] lg:min-h-0 lg:max-h-[480px] lg:flex-1">
            {next && <CardBelow key={next.id} item={next} />}
            <AnimatePresence initial={false} custom={left}>
              {item && (
                <SwipeCard key={`${item.id}-${item.version}`} item={item} onDecide={decide} />
              )}
            </AnimatePresence>
            {!item && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center text-sm text-stone-500 dark:text-stone-400">
                {failed ? (
                  <p role="alert">The icons couldn&rsquo;t load. Refresh the page to try again.</p>
                ) : loading ? (
                  <>
                    <Spinner />
                    <p>Loading icons</p>
                  </>
                ) : (
                  <p>{status.empty}</p>
                )}
              </div>
            )}
          </div>

          <div className="w-full max-w-[420px]">
            {earlier?.note && item && statusOf(item, known) === "todo" && (
              <p className="mb-3 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900">
                Changed since your note: &ldquo;{earlier.note}&rdquo;
              </p>
            )}
            <Input
              ref={field}
              aria-label="What to change"
              placeholder="What to change (optional)"
              value={note}
              disabled={!item}
              className="h-10 bg-white dark:bg-stone-900"
              onChange={(event) => item && setNotes({ ...notes, [item.id]: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Escape") event.currentTarget.blur();
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.currentTarget.blur();
                decide("edit");
              }}
            />
            <div className="mt-2 grid grid-cols-[1fr_auto_1fr] gap-2">
              <Button
                size="lg"
                variant="outline"
                title="Mark to edit (left arrow)"
                disabled={!item}
                onClick={() => decide("edit")}
              >
                Edit
              </Button>
              <Button
                size="icon-lg"
                variant="outline"
                title="Undo (Z)"
                aria-label="Undo"
                disabled={!past.length}
                onClick={undo}
              >
                <UndoLeftRound aria-hidden />
              </Button>
              <Button
                size="lg"
                variant="primary-blue"
                title="Accept (right arrow)"
                disabled={!item}
                onClick={() => decide("accept")}
              >
                Accept
              </Button>
            </div>
            <p className="mt-3 text-center text-xs text-stone-500 max-sm:hidden dark:text-stone-400">
              Swipe or use the arrow keys. Press N for a note, Z to undo.
            </p>
          </div>
        </section>

        <aside aria-label="All icons" className="flex min-h-0 flex-col lg:w-[360px]">
          <div className="shrink-0 px-2 pb-1 pt-3 lg:px-4 lg:pt-0">
            <Segments
              label="Show"
              value={filter.status}
              className="w-full"
              options={STATUSES.map(({ value, label }) => ({
                value,
                label: (
                  <>
                    {label}{" "}
                    <span className="font-normal tabular-nums text-stone-500 dark:text-stone-400">
                      {scope.filter((one) => statusOf(one, known) === value).length}
                    </span>
                  </>
                ),
              }))}
              onPick={(value) => narrow({ status: value })}
            />
          </div>
          <ul className="grid min-h-0 auto-rows-min grid-cols-3 gap-1 p-2 pb-4 sm:max-lg:grid-cols-6 lg:flex-1 lg:overflow-y-auto lg:px-4">
            {queue.map((one) => (
              <li key={one.id}>
                <button
                  type="button"
                  aria-current={one === item}
                  onClick={() => {
                    setLeft(null);
                    setChosen(one.id);
                  }}
                  className={cn(
                    "flex w-full min-w-0 flex-col items-center gap-1 rounded-xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
                    one === item
                      ? "bg-stone-100 dark:bg-stone-800"
                      : "hover:bg-stone-50 dark:hover:bg-stone-800/60"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/assets/illustrations/${one.id}.svg?v=${one.version}`}
                    alt=""
                    width={56}
                    height={56}
                    className="size-14"
                  />
                  <span className="w-full truncate text-center text-xs text-stone-600 dark:text-stone-300">
                    {one.icon.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}
