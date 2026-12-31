"use client";

import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { animate } from "motion/react";
import { MotionSpeed } from "@/components/homepage/motion-speed";

/** Moving by one copy loops without a seam; the others keep very wide screens full. */
const COPIES = [0, 1, 2];

/** Seconds, and curves for the track's speed. */
const STOP = { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } as const;
const START = { duration: 0.8, ease: [0.645, 0.045, 0.355, 1] } as const;

/** Pixels between the screen's edge and a card reached with the keyboard. */
const EDGE = 24;

/** Whether this is a repeat of the row, which the keyboard and screen readers skip. */
export const RepeatContext = createContext(false);

/**
 * A row that drifts without end. It eases to a stop under the mouse or while `held`, and
 * back up to speed after. Tabbing to something in it stops it there and then, in view.
 */
export function DriftTrack({
  seconds,
  held = false,
  children,
}: {
  seconds: number;
  held?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const speed = useContext(MotionSpeed);
  const heldRef = useRef(held);
  const updateRef = useRef<() => void>(undefined);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    // There is none with reduced motion, where the row scrolls by hand.
    const drift = () => track.getAnimations?.()[0];
    const setRate = (rate: number) => {
      const animation = drift();
      if (animation) animation.playbackRate = rate;
    };
    let hovered = track.matches(":hover");
    let focused = false;
    let target = hovered || heldRef.current ? 0 : speed;
    setRate(target);

    let easing: { stop: () => void } | undefined;
    const update = () => {
      const rate = hovered || focused || heldRef.current ? 0 : speed;
      if (rate === target) return;
      target = rate;
      easing?.stop();
      // From the speed it has now, so leaving halfway through a stop doesn't jump.
      easing = animate(drift()?.playbackRate ?? rate, rate, {
        ...(rate ? START : STOP),
        onUpdate: setRate,
      });
    };
    updateRef.current = update;

    // A tap also enters, but never leaves until the next one.
    const hover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovered = event.type === "pointerenter";
      update();
    };
    const focusIn = (event: FocusEvent) => {
      const item = event.target as HTMLElement;
      if (!item.matches(":focus-visible")) return;
      focused = true;
      easing?.stop();
      target = 0;
      setRate(0);
      const animation = drift();
      const { left, right } = item.getBoundingClientRect();
      if (!animation || (left >= EDGE && right <= window.innerWidth - EDGE)) return;
      const start = left - track.getBoundingClientRect().left - EDGE;
      const progress = Math.max(0, start / (track.offsetWidth / COPIES.length));
      animation.currentTime = progress * Number(animation.effect?.getTiming().duration);
    };
    const focusOut = () => {
      focused = false;
      update();
    };
    track.addEventListener("pointerenter", hover);
    track.addEventListener("pointerleave", hover);
    track.addEventListener("focusin", focusIn);
    track.addEventListener("focusout", focusOut);
    return () => {
      easing?.stop();
      track.removeEventListener("pointerenter", hover);
      track.removeEventListener("pointerleave", hover);
      track.removeEventListener("focusin", focusIn);
      track.removeEventListener("focusout", focusOut);
    };
  }, [speed]);

  useEffect(() => {
    heldRef.current = held;
    updateRef.current?.();
  }, [held]);

  return (
    <div
      ref={ref}
      className="hd-track"
      style={{ animationDuration: `var(--home-wall-time, ${seconds}s)` }}
    >
      {COPIES.map((copy) => (
        <RepeatContext key={copy} value={copy > 0}>
          <div className="hd-track__set" aria-hidden={copy > 0 || undefined}>
            {children}
          </div>
        </RepeatContext>
      ))}
    </div>
  );
}
