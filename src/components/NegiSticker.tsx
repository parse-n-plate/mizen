"use client";

import { useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { useBurst } from "@/hooks/useBurst";
import { screenBand } from "@/lib/pop-up-ads";

/** How long Negi stays after the click, in milliseconds. */
export const NEGI_VISIBLE_MS = 2200;

/** Easter egg: the Negi sticker. A click makes a big Negi pop up from the bottom of the screen. */
export function NegiSticker({
  size = 1,
  outline,
  ...props
}: Omit<ComponentProps<typeof InlineSticker>, "icon">) {
  const reduceMotion = useReducedMotion();
  const { started, items, start, remove } = useBurst<object>(NEGI_VISIBLE_MS);
  const [band, setBand] = useState({ top: 0, height: 0 });
  const hidden = reduceMotion ? { opacity: 0 } : { y: "110%" };

  return (
    <>
      <InlineSticker
        {...props}
        size={size}
        outline={outline}
        icon="negi-studio"
        label="Say hi to Negi"
        onClick={(event) => {
          setBand(screenBand(window.innerHeight, event.currentTarget.getBoundingClientRect().top));
          start([{}]);
        }}
      />
      {started &&
        createPortal(
          <div
            aria-hidden
            data-big-negi
            className="pointer-events-none fixed inset-x-0 z-50 flex items-end justify-center overflow-hidden md:justify-end md:pr-14 print:hidden"
            style={band}
          >
            <AnimatePresence>
              {items.map(({ id }) => (
                // One key, so clicking again keeps the same Negi up for longer.
                <motion.div
                  key="negi"
                  // Set just below the edge, so it looks planted.
                  className="pointer-events-auto -mb-[0.08em] cursor-pointer text-[160px] leading-none md:text-[190px]"
                  initial={hidden}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: reduceMotion
                      ? { duration: 0.2 }
                      : { type: "spring", duration: 0.55, bounce: 0.35 },
                  }}
                  exit={{ ...hidden, transition: { duration: 0.2, ease: "easeIn" } }}
                  onClick={() => remove(id)}
                >
                  {/* Wiggles once it is up, and again on another click. */}
                  <motion.div
                    key={id}
                    className="origin-bottom"
                    animate={reduceMotion ? undefined : { rotate: [0, 8, -8, 6, -4, 0] }}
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
              ))}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </>
  );
}
