"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DrawSurface, PENS, Toolbar, nextId, useDrawing } from "drawesome";
import "drawesome/styles.css";
import AltArrowLeft from "@solar-icons/react/csr/arrows/AltArrowLeft";
import AltArrowRight from "@solar-icons/react/csr/arrows/AltArrowRight";
import ChatRound from "@solar-icons/react/csr/messages/ChatRound";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/useIsMobile";
import { drawDraft, type Draft } from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";
import { BACKDROPS, Backdrops } from "./Backdrops";
import { Breadcrumb, Crumb } from "./Breadcrumb";
import { CommentLayer } from "./CommentLayer";
import {
  BOARD,
  MARGIN,
  marksKey,
  moveStrokes,
  saveMarks,
  type AllMarks,
  type Marks,
} from "./marks";
import { MarksMenu } from "./MarksMenu";
import { PAGE, PAGE_AT, usePens } from "./pens";
import { Drawing } from "./Picker";

type Props = {
  draft: Draft;
  marks: AllMarks;
  onMarks: (marks: AllMarks) => void;
  onDone: () => void;
  /** Goes to every icon, when that is not where this was opened from. */
  onHome?: () => void;
  /** Moves through a list of icons, where there is one. */
  steps?: { at: number; of: number; onStep: (by: number) => void };
};

/** One illustration, large, to comment on or draw over. */
export function Annotator({ draft, marks, onMarks, onDone, onHome, steps }: Props) {
  // The marks on screen hold their own state, so clearing them all starts them afresh.
  const [round, setRound] = useState(0);
  const name = draft.name || "Untitled";
  const key = useMemo(() => marksKey(draft), [draft]);
  // These carry over from one icon to the next.
  const [commenting, setCommenting] = useState(false);
  const [backdrop, setBackdrop] = useState(marks[key]?.backdrop ?? BACKDROPS[0].value);
  const pens = usePens(backdrop === BACKDROPS[1].value);

  const keys = useRef({ steps, onDone });
  useEffect(() => {
    keys.current = { steps, onDone };
  });
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (isTyping(event) || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Escape") keys.current.onDone();
      if (event.key === "ArrowLeft") keys.current.steps?.onStep(-1);
      if (event.key === "ArrowRight") keys.current.steps?.onStep(1);
      if (event.key === "n") setCommenting((on) => !on);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  return (
    <div className="flex h-dvh flex-col bg-white text-stone-900 dark:bg-stone-900 dark:text-stone-100">
      <header className="flex h-14 shrink-0 items-center gap-2 px-2 lg:px-3">
        <h1 className="sr-only">Annotate</h1>
        <Breadcrumb onHome={onHome ?? onDone}>
          {onHome && (
            <Crumb label={name} onClick={onDone}>
              <span className="truncate">{name}</span>
            </Crumb>
          )}
          <span aria-current="page" aria-live="polite" className="truncate px-2 font-medium">
            {onHome ? "Annotate" : name}
          </span>
        </Breadcrumb>
        {steps && (
          <span className="shrink-0 text-sm tabular-nums text-stone-500 max-sm:hidden dark:text-stone-400">
            {steps.at + 1} of {steps.of}
          </span>
        )}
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
        <MarksMenu
          marks={marks}
          onMarks={(next) => {
            onMarks(next);
            setRound((count) => count + 1);
          }}
        />
      </header>
      <section
        aria-label="Drawing"
        style={{ background: backdrop }}
        className="relative mx-2 mb-2 min-h-0 flex-1 overflow-hidden rounded-2xl ring-1 ring-inset ring-black/5 lg:mx-3 lg:mb-3 dark:ring-white/10"
      >
        <Page
          key={`${key}-${round}`}
          draft={draft}
          saved={marks[key]}
          backdrop={backdrop}
          pens={pens}
          commenting={commenting}
          onCommenting={setCommenting}
          onSave={(next) => onMarks(saveMarks(key, next))}
        />
        <Backdrops value={backdrop} onPick={setBackdrop} className="absolute left-2 top-2" />
      </section>
    </div>
  );
}

const isTyping = (event: KeyboardEvent) =>
  event.defaultPrevented ||
  !!(event.target as HTMLElement).closest?.(
    "input, textarea, [role=slider], [role=menu], [role=dialog]"
  );

/** The illustration with its marks, and the pens below it. */
function Page({
  draft,
  saved,
  backdrop,
  pens,
  commenting,
  onCommenting,
  onSave,
}: {
  draft: Draft;
  saved?: Marks;
  backdrop: string;
  pens: ReturnType<typeof usePens>;
  commenting: boolean;
  onCommenting: (commenting: boolean) => void;
  onSave: (marks: Marks) => void;
}) {
  const narrow = useIsMobile();
  const art = useRef<HTMLDivElement>(null);
  const svg = useMemo(() => drawDraft("annotated", draft, true), [draft]);
  const { strokes = [], comments = [] } = saved ?? {};
  // Ids start over on every visit, so saved strokes take new ones.
  const [start] = useState(() =>
    moveStrokes(strokes, PAGE_AT.x, PAGE_AT.y).map((stroke) => ({ ...stroke, id: nextId() }))
  );
  const drawing = useDrawing(start);
  const { tool, inkFor, select, adjust } = pens;
  const save = (change: Partial<Marks>) =>
    onSave({ draft, backdrop, strokes, comments, ...change });

  const kept = useRef(start);
  const latest = useRef(save);
  useEffect(() => {
    latest.current = save;
  });
  useEffect(() => {
    if (kept.current === drawing.strokes) return;
    kept.current = drawing.strokes;
    latest.current({ strokes: moveStrokes(drawing.strokes, -PAGE_AT.x, -PAGE_AT.y) });
  }, [drawing.strokes]);

  const pickUp = (id: typeof tool.active) => {
    select(id);
    onCommenting(false);
  };
  const shortcut = (event: KeyboardEvent) => {
    if (isTyping(event) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (event.metaKey || event.ctrlKey) {
      if (key !== "z") return;
      event.preventDefault();
      return event.shiftKey ? drawing.redo() : drawing.undo();
    }
    const by = { "[": -1, "]": 1 }[key];
    if (by && tool.active === "eraser") {
      adjust({ eraserSize: Math.min(120, Math.max(1, tool.eraserSize + by)) });
    } else if (by) {
      adjust({ size: Math.min(80, Math.max(1, tool.size + by)) });
    }
    if (key === "e") pickUp("eraser");
    const pen = offered.find((item) => item.key === key);
    if (pen) pickUp(pen.id);
  };
  const offered = PENS.filter(({ id }) =>
    (narrow ? ["pen", "highlighter"] : ["pencil", "pen", "marker", "highlighter"]).includes(id)
  );
  const pressed = useRef(shortcut);
  useEffect(() => {
    pressed.current = shortcut;
  });
  useEffect(() => {
    const press = (event: KeyboardEvent) => pressed.current(event);
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  return (
    <>
      <div className="absolute inset-x-2 bottom-28 top-2 flex items-center justify-center [container-type:size] max-sm:bottom-40">
        <div className="relative size-[min(100cqw,100cqh,800px)]">
          <div ref={art} className="absolute" style={{ inset: `${(MARGIN / BOARD) * 100}%` }}>
            <Drawing svg={svg} className="size-full" />
          </div>
          <DrawSurface
            drawing={drawing}
            board={PAGE}
            background="transparent"
            tool={
              tool.active === "eraser"
                ? { kind: "eraser", size: tool.eraserSize }
                : { ...tool, kind: "pen", pen: tool.active }
            }
            disabled={commenting}
            className="absolute"
            style={{
              left: `${(-PAGE_AT.x / BOARD) * 100}%`,
              top: `${(-PAGE_AT.y / BOARD) * 100}%`,
              width: `${(PAGE.w / BOARD) * 100}%`,
              height: `${(PAGE.h / BOARD) * 100}%`,
              maxWidth: "none",
            }}
          />
          <CommentLayer
            drawing={art}
            comments={comments}
            active={commenting}
            onChange={(next) => save({ comments: next })}
          />
        </div>
      </div>
      {commenting && !comments.length && (
        <p className="pointer-events-none absolute inset-x-4 top-4 text-center text-sm text-stone-500 max-sm:top-12">
          Click a part, or drag over an area, to comment on it.
        </p>
      )}
      <div className="pointer-events-none absolute inset-x-1 bottom-3 flex items-center justify-center gap-3 *:pointer-events-auto max-sm:flex-col max-sm:gap-2">
        <div className="sd min-w-0 max-w-full" data-theme="light" data-depth="regular">
          <Toolbar
            tool={tool}
            inkFor={inkFor}
            pens={offered}
            shortcuts
            controls={{
              minimize: false,
              opacity: false,
              ...(narrow && { size: false, clear: false, custom: false }),
            }}
            onSelect={pickUp}
            onChange={(change) => {
              adjust(change);
              onCommenting(false);
            }}
            canUndo={drawing.canUndo}
            canRedo={drawing.canRedo}
            onUndo={drawing.undo}
            onRedo={drawing.redo}
            onClear={drawing.clear}
            hasStrokes={drawing.strokes.length > 0}
          />
        </div>
        <button
          type="button"
          title="Comment (N)"
          aria-pressed={commenting}
          onClick={() => onCommenting(!commenting)}
          className={cn(
            "flex h-12 shrink-0 items-center gap-2 rounded-full px-5 text-sm font-medium shadow-md outline-none ring-1 ring-black/5 transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] focus-visible:ring-offset-2 motion-reduce:transition-none max-sm:h-10",
            commenting ? "bg-[var(--color-blue)] text-[#fff]" : "bg-[#fff] text-[#1c1917]"
          )}
        >
          <ChatRound aria-hidden className="size-5" />
          Comment
        </button>
      </div>
    </>
  );
}
