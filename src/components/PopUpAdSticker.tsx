"use client";

import { type ComponentProps, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { useBurst } from "@/hooks/useBurst";
import { cn } from "@/lib/utils";
import { ADS_VISIBLE_MS, AD_STAGGER, placeAds, type PlacedAd } from "@/lib/pop-up-ads";

/** Easter egg: the ad sticker, which fills the screen with ads for a moment when clicked. */
export function PopUpAdSticker(props: Omit<ComponentProps<typeof InlineSticker>, "icon">) {
  const reduceMotion = useReducedMotion();
  const { started, items: ads, start, remove } = useBurst<PlacedAd>(ADS_VISIBLE_MS);

  return (
    <>
      <InlineSticker
        {...props}
        icon="pop-up-ad"
        label="Show some pop-up ads"
        onClick={(event) => {
          const { top } = event.currentTarget.getBoundingClientRect();
          start(placeAds({ width: window.innerWidth, height: window.innerHeight }, top));
        }}
      />
      {started &&
        createPortal(
          <div
            aria-hidden
            data-pop-up-ads
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden print:hidden"
          >
            {/* Tells leaving ads whether they all go, one after another, or just the one clicked. */}
            <AnimatePresence custom={ads.length === 0}>
              {ads.map((ad) => (
                <motion.div
                  key={ad.id}
                  className="pointer-events-auto absolute cursor-pointer overflow-hidden rounded-2xl border-[3px] border-[#fff] bg-[#fff] text-stone-900 shadow-[0_0_0_1px_rgb(28_25_23/0.08),0_10px_28px_rgb(12_74_120/0.28)] select-none"
                  style={{
                    left: ad.left,
                    top: ad.top,
                    width: ad.width,
                    rotate: ad.rotate,
                  }}
                  initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.6 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    transition: reduceMotion
                      ? { duration: 0.2 }
                      : {
                          delay: ad.order * AD_STAGGER,
                          scale: {
                            type: "spring",
                            duration: 0.35,
                            bounce: 0.4,
                            delay: ad.order * AD_STAGGER,
                          },
                          opacity: { duration: 0.08, delay: ad.order * AD_STAGGER },
                        },
                  }}
                  exit="leave"
                  variants={{
                    leave: (all: boolean) => ({
                      opacity: 0,
                      scale: reduceMotion ? 1 : 0.8,
                      transition: {
                        duration: 0.14,
                        ease: "easeOut",
                        delay: all && !reduceMotion ? ad.order * 0.02 : 0,
                      },
                    }),
                  }}
                  onClick={() => remove(ad.id)}
                >
                  <div
                    className={cn(
                      "flex h-7 items-center justify-end px-2.5",
                      ad.blue ? "bg-[#1a86ff]" : "bg-[#ff3d0a]"
                    )}
                  >
                    <svg viewBox="0 0 12 12" className="size-3" fill="none">
                      <path
                        d="M1.500 1.500l9 9m0-9l-9 9"
                        stroke="#fff"
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div
                    className={cn(
                      "flex items-center",
                      ad.big ? "gap-3 p-3.5 sm:gap-3.5 sm:p-4.5" : "gap-2.5 p-3 sm:p-3.5"
                    )}
                  >
                    <ad.Icon
                      weight={ad.inner ? "BoldDuotone" : "Bold"}
                      color={ad.color}
                      className={cn(
                        "shrink-0",
                        ad.big ? "size-8 sm:size-10" : "size-7",
                        ad.inner && "[&>path]:opacity-100 [&>path:last-child]:fill-(--inner)"
                      )}
                      style={{ "--inner": ad.inner } as CSSProperties}
                    />
                    <p
                      className={cn(
                        "font-semibold text-balance text-stone-500",
                        ad.big
                          ? "text-[15px] leading-tight sm:text-[17px]"
                          : "text-sm leading-[1.2] sm:text-[15px]"
                      )}
                    >
                      {ad.text}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>,
          document.body
        )}
    </>
  );
}
