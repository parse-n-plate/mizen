"use client";

import { useContext, useEffect, useRef, type ReactNode } from "react";
import { animate } from "motion/react";
import { MotionSpeed } from "@/components/homepage/motion-speed";

/** Moving by one copy loops without a seam; the others keep very wide screens full. */
const COPIES = [0, 1, 2];

/** Seconds, and curves for the track's speed. */
const STOP = { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } as const;
const START = { duration: 0.8, ease: [0.645, 0.045, 0.355, 1] } as const;

/** A row that drifts without end. It eases to a stop under the mouse, and back up to speed after. */
export function DriftTrack({ seconds, children }: { seconds: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const speed = useContext(MotionSpeed);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    // There is none with reduced motion, where the row stays still.
    const drift = () => track.getAnimations?.()[0];
    const setRate = (rate: number) => {
      const animation = drift();
      if (animation) animation.playbackRate = rate;
    };
    setRate(track.matches(":hover") ? 0 : speed);

    let easing: { stop: () => void } | undefined;
    const easeTo = (rate: number, curve: typeof STOP | typeof START) => {
      easing?.stop();
      // From the speed it has now, so leaving halfway through a stop doesn't jump.
      easing = animate(drift()?.playbackRate ?? rate, rate, { ...curve, onUpdate: setRate });
    };
    // A tap also enters, but never leaves until the next one.
    const enter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") easeTo(0, STOP);
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") easeTo(speed, START);
    };
    track.addEventListener("pointerenter", enter);
    track.addEventListener("pointerleave", leave);
    return () => {
      easing?.stop();
      track.removeEventListener("pointerenter", enter);
      track.removeEventListener("pointerleave", leave);
    };
  }, [speed]);

  return (
    <div
      ref={ref}
      className="hd-track"
      style={{ animationDuration: `var(--home-wall-time, ${seconds}s)` }}
    >
      {COPIES.map((copy) => (
        <div key={copy} className="hd-track__set">
          {children}
        </div>
      ))}
    </div>
  );
}
