"use client";

import { cn } from "@/lib/utils";

/** A round handle on the drawing. Positions and sizes are in canvas units, 0 to 128. */
export function StageHandle({
  label,
  x,
  y,
  size,
  solid,
  selected,
  onSelect,
  onMove,
  onRemove,
}: {
  label: string;
  x: number;
  y: number;
  size: number;
  /** Shows a filled dot instead of a ring that appears on hover. */
  solid?: boolean;
  selected: boolean;
  onSelect: () => void;
  onMove: (x: number, y: number) => void;
  onRemove: () => void;
}) {
  const startDrag = (event: React.PointerEvent<HTMLButtonElement>) => {
    const target = event.currentTarget;
    const box = target.parentElement?.getBoundingClientRect();
    if (event.button !== 0 || !box) return;
    const { clientX, clientY, pointerId } = event;
    const perPixel = 128 / box.width;
    target.setPointerCapture(pointerId);
    onSelect();

    const drag = (moved: PointerEvent) =>
      onMove(x + (moved.clientX - clientX) * perPixel, y + (moved.clientY - clientY) * perPixel);
    const stop = () => {
      target.removeEventListener("pointermove", drag);
      target.removeEventListener("pointerup", stop);
      target.removeEventListener("pointercancel", stop);
    };
    target.addEventListener("pointermove", drag);
    target.addEventListener("pointerup", stop);
    target.addEventListener("pointercancel", stop);
  };

  const handleKey = (event: React.KeyboardEvent) => {
    const step = event.shiftKey ? 5 : 1;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const arrow = arrows[event.key];
    if (arrow) {
      event.preventDefault();
      onSelect();
      onMove(x + arrow[0], y + arrow[1]);
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      onRemove();
    }
  };

  return (
    <button
      type="button"
      aria-label={`${label}. Drag or use the arrow keys to move`}
      aria-pressed={selected}
      onPointerDown={startDrag}
      onClick={onSelect}
      onKeyDown={handleKey}
      style={{
        left: `${(x / 128) * 100}%`,
        top: `${(y / 128) * 100}%`,
        width: `${(size / 128) * 100}%`,
      }}
      className={cn(
        "group absolute flex aspect-square -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none items-center justify-center rounded-full outline-none active:cursor-grabbing",
        !solid && "border-2 border-transparent",
        !solid &&
          (selected
            ? "border-white shadow-[0_0_0_2px_var(--color-blue)]"
            : "hover:border-white/80 focus-visible:border-white focus-visible:shadow-[0_0_0_2px_var(--color-blue)]")
      )}
    >
      {solid && (
        <span
          className={cn(
            "size-3 rounded-full border-2 border-[var(--color-blue)] bg-white group-hover:bg-[var(--color-blue)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--color-blue)] group-focus-visible:ring-offset-2",
            selected && "bg-[var(--color-blue)]"
          )}
        />
      )}
    </button>
  );
}
