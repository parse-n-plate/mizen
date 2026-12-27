"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { InlineSticker } from "@/components/NoteStickers";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import { AD_ICONS, ADS_VISIBLE_MS, AD_STAGGER, placeAds, type PlacedAd } from "@/lib/pop-up-ads";

const AD_IMAGES = AD_ICONS.map((icon) => BRAND_ICONS_BY_ID[icon].src);

type OpenAd = PlacedAd & { id: string; order: number };

/** Easter egg: the ad sticker, which fills the screen with ads for a moment when clicked. */
export function PopUpAdSticker(props: Omit<ComponentProps<typeof InlineSticker>, "icon">) {
  const reduceMotion = useReducedMotion();
  const [burst, setBurst] = useState(0);
  const [ads, setAds] = useState<OpenAd[]>([]);

  // Load the pictures once the note is near, so the first click doesn't stall on them.
  const markRef = useRef<HTMLSpanElement>(null);
  const near = useInView(markRef, { once: true, margin: "400px 0px" });
  useEffect(() => {
    if (!near) return;
    for (const src of AD_IMAGES) {
      const image = new Image();
      image.src = src;
    }
  }, [near]);

  // Each click starts the clock again.
  useEffect(() => {
    if (!burst) return;
    const timer = setTimeout(() => setAds([]), ADS_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [burst]);

  return (
    <>
      <span ref={markRef} aria-hidden />
      <InlineSticker
        {...props}
        icon="pop-up-ad"
        label="Show some pop-up ads"
        onClick={(event) => {
          const { top } = event.currentTarget.getBoundingClientRect();
          const next = burst + 1;
          setBurst(next);
          setAds(
            placeAds({ width: window.innerWidth, height: window.innerHeight }, top).map(
              (ad, order) => ({ ...ad, order, id: `${next}-${order}` })
            )
          );
        }}
      />
      {burst > 0 &&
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
                  className="pointer-events-auto absolute cursor-pointer overflow-hidden rounded-2xl border-[3px] border-[#fff] text-stone-900 shadow-[0_10px_28px_rgb(12_74_120/0.28)] select-none"
                  style={{
                    left: ad.left,
                    top: ad.top,
                    width: ad.width,
                    rotate: ad.rotate,
                    backgroundColor: ad.color,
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
                  onClick={() => setAds((open) => open.filter(({ id }) => id !== ad.id))}
                >
                  <div className="flex h-7 items-center justify-end bg-[#ff3d0a] px-2.5">
                    <svg viewBox="0 0 12 12" className="size-3" fill="none">
                      <path
                        d="M1.500 1.500l9 9m0-9l-9 9"
                        stroke="#fff"
                        strokeWidth={3}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="flex items-center gap-2 p-2.5 sm:gap-2.5 sm:p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt=""
                      src={BRAND_ICONS_BY_ID[ad.icon].src}
                      draggable={false}
                      className="size-9 shrink-0 sm:size-11 object-contain"
                    />
                    <p className="text-sm leading-[1.2] font-semibold text-balance sm:text-[15px]">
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
