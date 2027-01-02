"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { indexAt, strideFor } from "@/lib/icon-grid";
import type { Starter } from "@/lib/illustration-maker";
import { IconTile } from "./IconTile";

const CELL = 136;
/** How far a press can wander before it counts as a drag. */
const SLOP = 6;

type Cell = { col: number; row: number };
const ARROWS: Record<string, Cell> = {
  ArrowLeft: { col: -1, row: 0 },
  ArrowRight: { col: 1, row: 0 },
  ArrowUp: { col: 0, row: -1 },
  ArrowDown: { col: 0, row: 1 },
};

/** The icons repeated in every direction. Drag, scroll or use the arrow keys to move around. */
export function InfiniteGrid({
  icons,
  marked,
  onOpen,
}: {
  icons: Starter[];
  /** The ids of the icons with annotations. */
  marked: Set<string>;
  onOpen: (icon: Starter) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const position = useRef({ x: 0, y: 0 });
  const drag = useRef({ id: -1, x: 0, y: 0, time: 0, vx: 0, vy: 0, moved: false });
  const glide = useRef(0);
  const [view, setView] = useState({ col: 0, row: 0, cols: 0, rows: 0 });
  // The one tile that Tab reaches. The arrow keys move it.
  const [active, setActive] = useState<Cell | null>(null);
  const stride = useMemo(() => strideFor(icons.length), [icons.length]);

  /** Moves the layer directly, and renders again only when new tiles come into view. */
  const moveTo = useCallback((x: number, y: number) => {
    position.current = { x, y };
    if (!box.current || !layer.current) return;
    layer.current.style.transform = `translate3d(${-x}px, ${-y}px, 0)`;
    const next = {
      col: Math.floor(x / CELL) - 1,
      row: Math.floor(y / CELL) - 1,
      cols: Math.ceil(box.current.clientWidth / CELL) + 3,
      rows: Math.ceil(box.current.clientHeight / CELL) + 3,
    };
    setView((now) =>
      now.col === next.col &&
      now.row === next.row &&
      now.cols === next.cols &&
      now.rows === next.rows
        ? now
        : next
    );
  }, []);

  useLayoutEffect(() => {
    const element = box.current!;
    const measure = () => moveTo(position.current.x, position.current.y);
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    measure();
    // React's wheel handler cannot stop the page from scrolling or going back.
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      cancelAnimationFrame(glide.current);
      const unit = event.deltaMode === 1 ? 16 : 1;
      const sideways = event.shiftKey && !event.deltaX;
      moveTo(
        position.current.x + (sideways ? event.deltaY : event.deltaX) * unit,
        position.current.y + (sideways ? 0 : event.deltaY) * unit
      );
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      resize.disconnect();
      element.removeEventListener("wheel", wheel);
      cancelAnimationFrame(glide.current);
    };
  }, [moveTo]);

  const press = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    cancelAnimationFrame(glide.current);
    const { pointerId: id, clientX: x, clientY: y, timeStamp: time } = event;
    drag.current = { id, x, y, time, vx: 0, vy: 0, moved: false };
  };

  const pull = (event: PointerEvent) => {
    const from = drag.current;
    if (from.id !== event.pointerId) return;
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
    if (!from.moved) {
      if (Math.hypot(dx, dy) < SLOP) return;
      from.moved = true;
      // Only a real drag takes the pointer, so a plain press still reaches the tile.
      box.current!.setPointerCapture(event.pointerId);
    }
    const passed = Math.max(1, event.timeStamp - from.time);
    from.vx = from.vx * 0.6 + (dx / passed) * 0.4;
    from.vy = from.vy * 0.6 + (dy / passed) * 0.4;
    Object.assign(from, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    moveTo(position.current.x - dx, position.current.y - dy);
  };

  const release = (event: PointerEvent) => {
    const from = drag.current;
    if (from.id !== event.pointerId) return;
    from.id = -1;
    // A pause before letting go means it should stay put.
    if (!from.moved || event.timeStamp - from.time > 60) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = performance.now();
    const step = (now: number) => {
      const passed = Math.min(32, Math.max(0, now - last));
      last = now;
      const slowed = Math.exp(-passed / 325);
      from.vx *= slowed;
      from.vy *= slowed;
      moveTo(position.current.x - from.vx * passed, position.current.y - from.vy * passed);
      if (Math.hypot(from.vx, from.vy) > 0.02) glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  };

  const inView = ({ col, row }: Cell) =>
    col >= view.col && col < view.col + view.cols && row >= view.row && row < view.row + view.rows;
  const middle = {
    col: view.col + Math.floor(view.cols / 2),
    row: view.row + Math.floor(view.rows / 2),
  };
  const reachable = active && inView(active) ? active : middle;

  const steer = (event: KeyboardEvent) => {
    const by = ARROWS[event.key];
    if (!by) return;
    event.preventDefault();
    cancelAnimationFrame(glide.current);
    const next = { col: reachable.col + by.col, row: reachable.row + by.row };
    const { clientWidth, clientHeight } = box.current!;
    const within = (at: number, start: number, size: number) =>
      Math.min(start, Math.max(at, start + CELL - size));
    moveTo(
      within(position.current.x, next.col * CELL, clientWidth),
      within(position.current.y, next.row * CELL, clientHeight)
    );
    setActive(next);
  };

  const target = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (active) target.current?.focus({ preventScroll: true });
  }, [active]);

  const cells = Array.from({ length: view.cols * view.rows }, (_, i) => ({
    col: view.col + (i % view.cols),
    row: view.row + Math.floor(i / view.cols),
  }));

  return (
    <div
      ref={box}
      role="group"
      aria-label="All icons, repeating. Use the arrow keys to move around."
      onPointerDown={press}
      onPointerMove={pull}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={steer}
      onClickCapture={(event) => {
        // Letting go of a drag over a tile should not open it. Keyboard clicks have no detail.
        if (drag.current.moved && event.detail) event.stopPropagation();
      }}
      className="relative min-h-0 flex-1 cursor-grab touch-none select-none overflow-clip active:cursor-grabbing"
    >
      <div ref={layer} className="absolute left-0 top-0 will-change-transform">
        {cells.map(({ col, row }) => {
          const icon = icons[indexAt(col, row, icons.length, stride)];
          const reached = col === reachable.col && row === reachable.row;
          return (
            <div
              key={`${col},${row}`}
              className="absolute p-1.5"
              style={{ left: col * CELL, top: row * CELL, width: CELL, height: CELL }}
            >
              <IconTile
                ref={reached ? target : undefined}
                icon={icon}
                marked={marked.has(icon.from)}
                tabIndex={reached ? 0 : -1}
                onOpen={() => onOpen(icon)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
