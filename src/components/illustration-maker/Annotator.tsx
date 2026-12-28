"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import AltArrowRight from "@solar-icons/react/csr/arrows/AltArrowRight";
import ChatRound from "@solar-icons/react/csr/messages/ChatRound";
import Pen from "@solar-icons/react/csr/messages/Pen2";
import { Button } from "@/components/ui/button";
import { drawDraft, type Draft } from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";
import { Annotate } from "./Annotate";
import { BACKDROPS, Backdrops } from "./Backdrops";
import { CommentLayer } from "./CommentLayer";
import { BOARD, MARGIN, marksKey, saveMarks, type AllMarks, type Marks } from "./marks";
import { MarksMenu } from "./MarksMenu";
import { Drawing } from "./Picker";

/** One illustration, large, to comment on or draw over. */
export function Annotator({
  draft,
  marks,
  onMarks,
  onDone,
  steps,
}: {
  draft: Draft;
  marks: AllMarks;
  onMarks: (marks: AllMarks) => void;
  onDone: () => void;
  /** Moves through a list of icons, where there is one. */
  steps?: { at: number; of: number; onStep: (by: number) => void };
}) {
  const [drawing, setDrawing] = useState(false);
  // The pens and the comments hold their own state, so clearing them all starts both afresh.
  const [round, setRound] = useState(0);
  const key = useMemo(() => marksKey(draft), [draft]);
  const svg = useMemo(() => drawDraft("annotated", draft, true), [draft]);
  const saved = marks[key];
  const [backdrop, setBackdrop] = useState(saved?.backdrop ?? BACKDROPS[0].value);
  const art = useRef<HTMLDivElement>(null);
  const { strokes = [], comments = [] } = saved ?? {};
  const save = (change: Partial<Marks>) =>
    onMarks(saveMarks(key, { draft, backdrop, strokes, comments, ...change }));

  const keys = useRef({ steps, onDone });
  useEffect(() => {
    keys.current = { steps, onDone };
  });
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (target.closest?.("input, textarea, [role=slider], [role=menu], [role=dialog]")) return;
      if (event.key === "Escape") keys.current.onDone();
      if (event.key === "ArrowLeft") keys.current.steps?.onStep(-1);
      if (event.key === "ArrowRight") keys.current.steps?.onStep(1);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  return (
    <div className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">
      <header className="flex h-14 shrink-0 items-center gap-2 px-2 lg:px-3">
        <Button variant="primary-blue" onClick={onDone}>
          Done
        </Button>
        {steps && (
          <div className="flex items-center">
            <Button
              size="icon"
              variant="ghost"
              aria-label="Previous icon"
              onClick={() => steps.onStep(-1)}
            >
              <AltArrowLeft aria-hidden />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              aria-label="Next icon"
              onClick={() => steps.onStep(1)}
            >
              <AltArrowRight aria-hidden />
            </Button>
          </div>
        )}
        <h1 aria-live="polite" className="min-w-0 flex-1 truncate font-sans text-sm font-medium">
          {draft.name || "Untitled"}
          {steps && (
            <span className="ml-2 tabular-nums text-stone-500 dark:text-stone-400">
              {steps.at + 1} of {steps.of}
            </span>
          )}
        </h1>
        <div
          role="group"
          aria-label="Annotate with"
          className="flex rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800"
        >
          {[
            { label: "Comment", Icon: ChatRound, on: !drawing },
            { label: "Draw", Icon: Pen, on: drawing },
          ].map(({ label, Icon, on }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              aria-pressed={on}
              onClick={() => setDrawing(label === "Draw")}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
                on
                  ? "bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-stone-100"
                  : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
              )}
            >
              <Icon aria-hidden className="size-4" />
              <span className="max-sm:hidden">{label}</span>
            </button>
          ))}
        </div>
        <MarksMenu
          marks={marks}
          onMarks={(next) => {
            onMarks(next);
            setRound(round + 1);
          }}
        />
      </header>
      <section
        aria-label="Drawing"
        style={{ background: backdrop }}
        className="relative mx-2 mb-2 min-h-0 flex-1 overflow-hidden rounded-2xl ring-1 ring-inset ring-black/5 lg:mx-3 lg:mb-3 dark:ring-white/10"
      >
        {/* The pens sit below the drawing. */}
        <div className="absolute inset-x-2 bottom-28 top-2 flex items-center justify-center [container-type:size]">
          <div className="relative size-[min(100cqw,100cqh,800px)]">
            <div ref={art} className="absolute" style={{ inset: `${(MARGIN / BOARD) * 100}%` }}>
              <Drawing svg={svg} className="size-full" />
            </div>
            <Annotate
              key={`pens-${key}-${round}`}
              dark={backdrop === BACKDROPS[1].value}
              drawing={drawing}
              strokes={strokes}
              onChange={(next) => save({ strokes: next })}
            />
            <CommentLayer
              key={`comments-${key}-${round}`}
              drawing={art}
              comments={comments}
              active={!drawing}
              onChange={(next) => save({ comments: next })}
            />
          </div>
        </div>
        <Backdrops value={backdrop} onPick={setBackdrop} className="absolute left-2 top-2" />
        {!drawing && (
          <p className="pointer-events-none absolute inset-x-4 bottom-8 text-center text-sm text-stone-500">
            Click a part, or drag over an area, to comment on it.
          </p>
        )}
      </section>
    </div>
  );
}
