"use client";

import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import type { Item, Verdict } from "@/lib/illustration-review";
import { cn } from "@/lib/utils";

const FAR = 110;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const CARD =
  "absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl bg-white p-6 shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_12px_32px_rgb(0_0_0/0.08)] dark:bg-stone-800 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]";

const art = (id: string) => `/assets/illustrations/${id}.svg`;

/** What is on a card. The version keeps an old copy from showing after a change. */
export function CardFace({ item: { id, icon, section, version } }: { item: Item }) {
  const src = `${art(id)}?v=${version}`;
  return (
    <>
      <div className="absolute right-4 top-4 flex gap-1.5">
        {["bg-stone-100", "bg-[#1c1917]"].map((background) => (
          <span key={background} className={cn("rounded-lg p-1.5", background)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={24} height={24} draggable={false} className="size-6" />
          </span>
        ))}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={256}
        height={256}
        draggable={false}
        className="min-h-0 w-full flex-1 object-contain p-4 pt-12"
      />
      <div className="text-center">
        <h2 className="font-sans text-lg font-semibold">{icon.name}</h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">{section}</p>
      </div>
    </>
  );
}

/** The next card, waiting underneath. */
export const CardBelow = ({ item }: { item: Item }) => (
  <div aria-hidden className={cn(CARD, "translate-y-5 scale-[0.96]")}>
    <CardFace item={item} />
  </div>
);

/** The card on top. Drag it right to accept, or left to mark it. */
export function SwipeCard({
  item,
  onDecide,
}: {
  item: Item;
  onDecide: (verdict: Verdict) => void;
}) {
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, (value) => value / 24);
  const accept = useTransform(x, [24, FAR], [0, 1]);
  const edit = useTransform(x, [-FAR, -24], [1, 0]);
  return (
    <motion.div
      className={cn(CARD, "cursor-grab touch-pan-y select-none active:cursor-grabbing")}
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={1}
      onDragEnd={(_, { offset, velocity }) => {
        // A quick flick counts as going further.
        const reach = offset.x + velocity.x * 0.12;
        if (Math.abs(reach) > FAR) onDecide(reach > 0 ? "accept" : "edit");
      }}
      variants={{
        below: still ? { opacity: 1 } : { scale: 0.96, y: 20 },
        top: { scale: 1, y: 0, opacity: 1 },
        gone: (verdict: Verdict | null) => ({
          zIndex: 1,
          opacity: 0,
          ...(!still && verdict && { x: verdict === "edit" ? -560 : 560 }),
        }),
      }}
      initial="below"
      animate="top"
      exit="gone"
      transition={{ duration: 0.22, ease: EASE_OUT }}
    >
      <CardFace item={item} />
      {[
        { label: "Accept", opacity: accept, style: "bg-[#3f7a05]" },
        { label: "Edit", opacity: edit, style: "bg-[#c2410c]" },
      ].map(({ label, opacity, style }) => (
        <motion.span
          key={label}
          aria-hidden
          style={{ opacity }}
          className={cn(
            "absolute left-4 top-4 rounded-lg px-3 py-1.5 text-sm font-semibold text-[#fff]",
            style
          )}
        >
          {label}
        </motion.span>
      ))}
    </motion.div>
  );
}
