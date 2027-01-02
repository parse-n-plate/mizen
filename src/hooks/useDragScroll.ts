import { useEffect, type RefObject } from "react";
import { animate } from "motion/react";

/** Pixels the mouse moves before a press is a drag and no longer a click. */
const THRESHOLD = 6;
/** Seconds of the release speed that carry the row on. */
const CARRY = 0.18;
/** Milliseconds without moving after which a release has no speed left. */
const PAUSE = 80;

/**
 * Lets a mouse drag a snapping row of equal cards, which then settles on one. A press that
 * doesn't move still clicks. Touch and trackpads scroll it as they always do.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>, reduceMotion: boolean) {
  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    let press: { id: number; x: number; left: number } | undefined;
    let pressed: HTMLElement | null = null;
    let dragging = false;
    let last = { x: 0, time: 0 };
    /** Pixels per second, in the direction the row scrolls. */
    let speed = 0;
    let settling: { stop: () => void } | undefined;

    const rest = () => {
      settling?.stop();
      settling = undefined;
      row.style.scrollSnapType = "";
    };

    const settle = () => {
      const [first, second] = row.children;
      const step = second
        ? second.getBoundingClientRect().left - first.getBoundingClientRect().left
        : 0;
      if (!step) return rest();
      const from = row.scrollLeft;
      const card = Math.round((from + speed * CARRY) / step);
      const to = Math.min(Math.max(0, card * step), row.scrollWidth - row.clientWidth);
      if (reduceMotion) {
        row.scrollLeft = to;
        return rest();
      }
      settling = animate(from, to, {
        type: "spring",
        duration: 0.5,
        bounce: 0,
        velocity: speed,
        onUpdate: (left) => {
          row.scrollLeft = left;
        },
        onComplete: rest,
      });
    };

    const down = (event: PointerEvent) => {
      dragging = false;
      // The arrows beside the row take over from a drag that's still settling.
      if (!row.contains(event.target as Node)) {
        if (settling) rest();
        return;
      }
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      // Catches a row that's still settling. Snapping stays off until it's let go.
      settling?.stop();
      press = { id: event.pointerId, x: event.clientX, left: row.scrollLeft };
      pressed = (event.target as HTMLElement).closest("button");
      last = { x: event.clientX, time: event.timeStamp };
      speed = 0;
    };
    const move = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.id) return;
      if (!dragging) {
        if (Math.abs(event.clientX - press.x) < THRESHOLD) return;
        dragging = true;
        // From here, so the row doesn't jump by the threshold.
        press.x = event.clientX;
        row.setPointerCapture(event.pointerId);
        row.style.scrollSnapType = "none";
        row.dataset.dragging = "";
      }
      const elapsed = event.timeStamp - last.time;
      if (elapsed > 0) {
        const now = ((last.x - event.clientX) / elapsed) * 1000;
        speed = speed * 0.4 + now * 0.6;
        last = { x: event.clientX, time: event.timeStamp };
      }
      row.scrollLeft = press.left + press.x - event.clientX;
    };
    const up = (event: PointerEvent) => {
      if (!press || event.pointerId !== press.id) return;
      press = undefined;
      delete row.dataset.dragging;
      if (event.timeStamp - last.time > PAUSE) speed = 0;
      if (dragging || settling) settle();
      // The click comes straight after. Later ones, as from the keyboard, are meant.
      setTimeout(() => {
        dragging = false;
      });
    };
    // The click that ends a drag isn't meant for the card under it.
    const click = (event: MouseEvent) => {
      if (!dragging) {
        // A row caught while settling can slip under the mouse before it's let go, which
        // leaves the click between two cards. It was meant for the one that was pressed.
        if (event.target === row) pressed?.click();
        return;
      }
      dragging = false;
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener("pointerdown", down);
    row.addEventListener("click", click, true);
    row.addEventListener("wheel", rest, { passive: true });
    // On the window, for the arrows, and a press let go outside the row before it became a drag.
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      rest();
      delete row.dataset.dragging;
      window.removeEventListener("pointerdown", down);
      row.removeEventListener("click", click, true);
      row.removeEventListener("wheel", rest);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [ref, reduceMotion]);
}
