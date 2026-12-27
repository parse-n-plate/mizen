"use client";

import { useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { useBurst } from "@/hooks/useBurst";
import { SPROUTS_VISIBLE_MS, growSprouts, type Sprout } from "@/lib/negi-sprouts";
import { screenBand } from "@/lib/pop-up-ads";

/** Easter egg: the Negi sticker. A click grows a row of Negis along the bottom of the screen. */
export function NegiSticker({
  size = 1,
  outline,
  ...props
}: Omit<ComponentProps<typeof InlineSticker>, "icon">) {
  const reduceMotion = useReducedMotion();
  const { started, items, start, remove } = useBurst<Sprout>(SPROUTS_VISIBLE_MS);
  const [band, setBand] = useState({ top: 0, height: 0 });

  return (
    <>
      <InlineSticker
        {...props}
        size={size}
        outline={outline}
        icon="negi-studio"
        label="Grow some Negis"
        onClick={(event) => {
          setBand(screenBand(window.innerHeight, event.currentTarget.getBoundingClientRect().top));
          start(growSprouts(window.innerWidth));
        }}
      />
      {started &&
        createPortal(
          <div
            aria-hidden
            data-negi-sprouts
            className="pointer-events-none fixed inset-x-0 z-50 overflow-hidden print:hidden"
            style={band}
          >
            <AnimatePresence>
              {items.map((sprout) => {
                const hidden = reduceMotion ? { opacity: 0 } : { y: "110%" };
                return (
                  <motion.div
                    key={sprout.id}
                    className="pointer-events-auto absolute bottom-0 origin-bottom cursor-pointer leading-none"
                    // Set just below the edge, so it looks planted.
                    style={{
                      left: sprout.x,
                      fontSize: sprout.height,
                      marginBottom: -sprout.height * 0.1,
                      marginLeft: -sprout.height * 0.3,
                    }}
                    initial={hidden}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: reduceMotion
                        ? { duration: 0.2 }
                        : { type: "spring", duration: 0.5, bounce: 0.35, delay: sprout.delay },
                    }}
                    exit={{
                      ...hidden,
                      transition: {
                        duration: 0.2,
                        ease: "easeIn",
                        delay: 0,
                      },
                    }}
                    onClick={() => remove(sprout.id)}
                  >
                    <motion.div
                      className="origin-bottom"
                      initial={{ rotate: sprout.rotate }}
                      animate={
                        reduceMotion
                          ? undefined
                          : { rotate: [0, 7, -7, 5, 0].map((turn) => turn + sprout.rotate) }
                      }
                      transition={{ delay: sprout.delay + 0.45, duration: 0.9, ease: "easeInOut" }}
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
