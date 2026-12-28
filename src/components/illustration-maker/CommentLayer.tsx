import { useRef, useState, type PointerEvent, type RefObject } from "react";
import TrashBinMinimalistic from "@solar-icons/react/csr/ui/TrashBinMinimalistic";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BOARD, partName, type Comment } from "./marks";

/** How far a press can wander before it selects an area. */
const SLOP = 8;
type Box = { x: number; y: number; w: number; h: number };
const percent = (value: number) => `${(value / BOARD) * 100}%`;
const place = ({ x, y, w, h }: Box) => ({
  left: percent(x),
  top: percent(y),
  width: percent(w),
  height: percent(h),
});

/** Click a part of the drawing, or drag over an area, to say what is wrong with it. */
export function CommentLayer({
  drawing,
  comments,
  active,
  onChange,
}: {
  /** The drawing underneath, to look up what was clicked. */
  drawing: RefObject<HTMLDivElement | null>;
  comments: Comment[];
  /** Off while the pens are out. The comments stay in view. */
  active: boolean;
  onChange: (comments: Comment[]) => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const press = useRef<{ id: number; x: number; y: number } | null>(null);
  const [area, setArea] = useState<Box | null>(null);
  const [hover, setHover] = useState<{ box: Box; label: string } | null>(null);
  const [open, setOpen] = useState<Comment | null>(null);

  const toBoard = (clientX: number, clientY: number) => {
    const box = layer.current!.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / box.width) * BOARD,
      y: ((clientY - box.top) / box.height) * BOARD,
    };
  };
  const toClient = (x: number, y: number): [number, number] => {
    const box = layer.current!.getBoundingClientRect();
    return [box.left + (x / BOARD) * box.width, box.top + (y / BOARD) * box.height];
  };
  /** The topmost shape of the drawing at a place on the screen. */
  const shapeAt = (clientX: number, clientY: number) =>
    document
      .elementsFromPoint(clientX, clientY)
      .find(
        (item) => item.tagName !== "svg" && drawing.current?.querySelector("svg")?.contains(item)
      );

  const describe = (shape: Element) => ({
    part: shape.closest("[data-part]")?.getAttribute("data-part") ?? "",
    paint: shape.getAttribute("fill") ?? "",
  });

  /** Everything the comment is about: what is under the press, or a sample of the area. */
  const targets = ({ x, y, w, h }: Box) => {
    const steps = w || h ? [0.1, 0.3, 0.5, 0.7, 0.9] : [0];
    const found = steps
      .flatMap((down) => steps.map((across) => shapeAt(...toClient(x + w * across, y + h * down))))
      .filter((shape) => shape !== undefined)
      .map(describe);
    return [...new Map(found.map((item) => [`${item.part}|${item.paint}`, item])).values()];
  };

  const point = (event: PointerEvent) => {
    const from = press.current;
    const { x, y } = toBoard(event.clientX, event.clientY);
    if (from) {
      if (from.id !== event.pointerId) return;
      const box = {
        x: Math.min(x, from.x),
        y: Math.min(y, from.y),
        w: Math.abs(x - from.x),
        h: Math.abs(y - from.y),
      };
      if (area || Math.hypot(box.w, box.h) > SLOP) setArea(box);
      return;
    }
    const shape = event.pointerType === "touch" ? undefined : shapeAt(event.clientX, event.clientY);
    if (!shape) return setHover(null);
    const target = describe(shape);
    // A dish is made of parts with several shapes each. Anything else is picked shape by shape.
    const shapes = target.part
      ? [...drawing.current!.querySelectorAll(`[data-part="${CSS.escape(target.part)}"]`)]
      : [shape];
    const boxes = shapes
      .filter(({ tagName }) => tagName !== "g")
      .map((item) => item.getBoundingClientRect());
    const start = toBoard(
      Math.min(...boxes.map(({ left }) => left)),
      Math.min(...boxes.map(({ top }) => top))
    );
    const end = toBoard(
      Math.max(...boxes.map(({ right }) => right)),
      Math.max(...boxes.map(({ bottom }) => bottom))
    );
    setHover({
      box: { ...start, w: end.x - start.x, h: end.y - start.y },
      label: partName(target),
    });
  };

  const release = (event: PointerEvent) => {
    const from = press.current;
    if (!from || from.id !== event.pointerId) return;
    press.current = null;
    setArea(null);
    if (event.type === "pointercancel") return;
    const box = area ?? { x: from.x, y: from.y, w: 0, h: 0 };
    setOpen({ id: crypto.randomUUID(), ...box, targets: targets(box), text: "" });
    setHover(null);
  };

  /** Saved with every letter, so moving on never loses a comment. Clearing the text removes it. */
  const write = (text: string) => {
    if (!open) return;
    const next = { ...open, text };
    setOpen(next);
    const known = comments.some(({ id }) => id === open.id);
    if (!text.trim()) onChange(comments.filter(({ id }) => id !== open.id));
    else if (known) onChange(comments.map((item) => (item.id === open.id ? next : item)));
    else onChange([...comments, next]);
  };

  const shown = open && !comments.some(({ id }) => id === open.id) ? [...comments, open] : comments;
  const above = open && open.y + open.h > BOARD * 0.6;

  return (
    // Reaches past the drawing's square to the edges of the page, which cuts off the rest.
    <div
      ref={layer}
      className={cn(
        "absolute inset-0 before:absolute before:-inset-x-[200%] before:-inset-y-full before:content-['']",
        active ? "cursor-crosshair touch-none" : "pointer-events-none"
      )}
      onPointerDown={(event) => {
        if (event.target !== event.currentTarget || event.button !== 0 || press.current) return;
        // Keeps the new comment's text field focused once it opens.
        event.preventDefault();
        setOpen(null);
        event.currentTarget.setPointerCapture(event.pointerId);
        press.current = { id: event.pointerId, ...toBoard(event.clientX, event.clientY) };
      }}
      onPointerMove={(event) => {
        if (press.current || event.target === event.currentTarget) point(event);
        else setHover(null);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={() => setHover(null)}
    >
      {hover && !area && (
        <div
          className="pointer-events-none absolute rounded-md border-2 border-[var(--color-blue)]"
          style={place(hover.box)}
        >
          <span className="absolute -top-7 left-0 whitespace-nowrap rounded-md bg-stone-900 px-2 py-1 text-xs font-medium text-white dark:bg-stone-100 dark:text-stone-900">
            {hover.label}
          </span>
        </div>
      )}
      {area && (
        <div
          className="pointer-events-none absolute rounded-md border-2 border-dashed border-[var(--color-blue)] bg-sky-400/15"
          style={place(area)}
        />
      )}
      {shown.map((comment, index) => (
        <div key={comment.id} className="pointer-events-none absolute" style={place(comment)}>
          {comment.w + comment.h > 0 && (
            <div className="absolute inset-0 rounded-md border-2 border-[var(--color-blue)]" />
          )}
          <button
            type="button"
            aria-label={`Comment ${index + 1}: ${comment.text || "new"}`}
            title={comment.text}
            disabled={!active}
            onClick={() => setOpen(comment)}
            className="pointer-events-auto absolute -left-3 -top-3 flex size-6 cursor-pointer items-center justify-center rounded-full bg-[var(--color-blue)] text-xs font-semibold tabular-nums text-[#fff] shadow-sm outline-none ring-2 ring-[#fff] after:absolute after:-inset-2 after:content-[''] focus-visible:ring-stone-900 disabled:pointer-events-none"
          >
            {index + 1}
          </button>
        </div>
      ))}
      {open && active && (
        <div
          role="dialog"
          aria-label="Comment"
          className="absolute z-10 w-64 cursor-auto rounded-xl bg-white p-2 shadow-lg ring-1 ring-black/10 dark:bg-stone-800 dark:ring-white/15"
          style={{
            left: `clamp(0px, calc(${percent(open.x + open.w / 2)} - 8rem), calc(100% - 16rem))`,
            ...(above
              ? { bottom: `calc(${percent(BOARD - open.y)} + 1.25rem)` }
              : { top: `calc(${percent(open.y + open.h)} + 1.25rem)` }),
          }}
        >
          <textarea
            // Starts over for each comment, so the cursor lands in the right one.
            key={open.id}
            autoFocus
            rows={2}
            aria-label="What should change?"
            placeholder="What should change?"
            value={open.text}
            onChange={(event) => write(event.target.value)}
            onKeyDown={(event) => {
              const done =
                event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
              if (!done && event.key !== "Escape") return;
              event.preventDefault();
              event.stopPropagation();
              setOpen(null);
            }}
            className="block w-full resize-none rounded-lg bg-transparent px-2 py-1 text-base outline-none sm:text-sm"
          />
          <div className="flex items-center justify-between gap-2 pl-2">
            <span className="truncate text-xs text-stone-500 dark:text-stone-400">
              {open.targets.map(partName).join(", ") || "Empty space"}
            </span>
            <Button
              size="icon"
              variant="ghost"
              title="Delete comment"
              aria-label="Delete comment"
              className="size-8 shrink-0"
              onClick={() => {
                onChange(comments.filter(({ id }) => id !== open.id));
                setOpen(null);
              }}
            >
              <TrashBinMinimalistic aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
