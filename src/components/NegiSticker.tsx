"use client";

import { useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { useBurst } from "@/hooks/useBurst";
import { screenBand } from "@/lib/pop-up-ads";
import { cn } from "@/lib/utils";

/** How long Negi stays after the click, in milliseconds. */
export const NEGI_VISIBLE_MS = 2200;

/** How far Negi leans into the page, in degrees. */
const LEAN = 38;
type Visit = { side: "left" | "right"; top: number };

/**
 * Easter egg: the Negi sticker. A click makes a big Negi lean in from the side of the
 * screen, level with the click and from the other side each time.
 */
export function NegiSticker({
  size = 1,
  outline,
  ...props
}: Omit<ComponentProps<typeof InlineSticker>, "icon">) {
  const reduceMotion = useReducedMotion();
  const { started, items, start, remove } = useBurst<Visit>(NEGI_VISIBLE_MS);
  const [band, setBand] = useState({ top: 0, height: 0 });
  const [lastSide, setLastSide] = useState<Visit["side"]>("left");

  return (
    <>
      <InlineSticker
        {...props}
        size={size}
        outline={outline}
        icon="negi-studio"
        label="Say hi to Negi"
        onClick={(event) => {
          const clickY = event.currentTarget.getBoundingClientRect().top;
          const next = screenBand(window.innerHeight, clickY);
          // Clicking again while Negi is out keeps them on the same side for longer.
          const side = items[0]?.side ?? (lastSide === "left" ? "right" : "left");
          setBand(next);
          setLastSide(side);
          start([{ side, top: Math.min(Math.max(clickY - next.top, 120), next.height - 100) }]);
        }}
      />
      {started &&
        createPortal(
          <div
            aria-hidden
            data-big-negi
            className="pointer-events-none fixed inset-x-0 z-50 overflow-hidden print:hidden"
            style={band}
          >
            <AnimatePresence>
              {items.map(({ id, side, top }) => {
                const lean = side === "left" ? LEAN : -LEAN;
                const hidden = reduceMotion
                  ? { opacity: 0 }
                  : { x: side === "left" ? "-1.2em" : "1.2em" };
                return (
                  // One key per side, so clicking again keeps the same Negi out for longer.
                  <motion.div
                    key={side}
                    // The feet sit just past the edge, so Negi looks like they are peeking in.
                    className={cn(
                      "pointer-events-auto absolute -mt-[0.65em] cursor-pointer text-[160px] leading-none md:text-[190px]",
                      side === "left" ? "-left-[0.2em]" : "-right-[0.2em]"
                    )}
                    style={{ top }}
                    initial={hidden}
                    animate={{
                      opacity: 1,
                      x: "0em",
                      transition: reduceMotion
                        ? { duration: 0.2 }
                        : { type: "spring", duration: 0.55, bounce: 0.35 },
                    }}
                    exit={{ ...hidden, transition: { duration: 0.2, ease: "easeIn" } }}
                    onClick={() => remove(id)}
                  >
                    {/* Wiggles once out, and again on another click. */}
                    <motion.div
                      key={id}
                      className="origin-bottom"
                      style={{ rotate: lean }}
                      animate={
                        reduceMotion
                          ? undefined
                          : { rotate: [0, 8, -8, 6, -4, 0].map((turn) => lean + turn) }
                      }
                      transition={{ delay: 0.45, duration: 1.1, ease: "easeInOut" }}
                    >
                      <InlineSticker
                        icon="negi-studio"
                        gap={0}
                        // The same proportions as the one in the note, so its artwork is ready.
                        outline={outline === undefined ? undefined : outline / size}
                        className="block"
                      />
                    </motion.div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </>
  );
}
