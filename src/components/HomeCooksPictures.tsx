"use client";

import type { ReactNode } from "react";
import { Caveat } from "next/font/google";
import { motion } from "motion/react";
import { FoodIcon, Shot, Sticker, Surface, foodSrc } from "@/components/FeatureThumbnails";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import type { HomeCooksMoment } from "@/lib/product-copy";
import { cn } from "@/lib/utils";

/**
 * One picture per kitchen moment. The tile supplies the background, so these sit
 * on nothing. Each plays once in view and again on hover, like the feature pictures.
 */

const handwriting = Caveat({ subsets: ["latin"], weight: ["500", "700"], preload: false });
const EASE = [0.23, 1, 0.32, 1] as const;
const ON_TILE = "bg-none dark:bg-none";
const noop = () => {};

/* ── It's Tuesday and you're hungry: a cluttered recipe site, then the recipe ── */

const TUESDAY_BEATS = [700, 2100] as const;
const TACO_INGREDIENTS = ["8 corn tortillas", "2 large potatoes", "1 cup cabbage", "1 lime"];
const TACO_STEPS = [
  "Boil the potatoes until soft, then mash with salt.",
  "Fill the tortillas and fold them in half.",
  "Fry until crisp on both sides.",
];

function TuesdayPicture() {
  return (
    <Shot
      beats={TUESDAY_BEATS}
      fade={false}
      className={cn(ON_TILE, "max-sm:h-[500px] sm:max-[1120px]:h-[456px] min-[1120px]:h-full")}
    >
      {(step) => {
        const clean = step >= 2;
        return (
          <>
            {/* Sits in the middle on its own, then steps aside for the recipe. */}
            <motion.div
              initial={false}
              animate={{ x: clean ? "0%" : "var(--center)" }}
              transition={{ duration: clean ? 0.7 : 0, ease: EASE }}
              className="absolute left-5 top-2 h-[560px] w-[calc(100%-2.5rem)] [--center:0%] sm:left-8 sm:w-[54%] sm:[--center:34%]"
            >
              <Surface className="inset-0 overflow-hidden">
                <CrowdedPage popup={step >= 1} />
                <span
                  className={cn(
                    "absolute inset-0 bg-[#a9d6f8] transition-opacity duration-500 dark:bg-[#17395c]",
                    clean ? "opacity-35" : "opacity-0"
                  )}
                />
              </Surface>
            </motion.div>
            <motion.div
              initial={false}
              animate={{ y: clean ? 0 : 520 }}
              transition={{ duration: clean ? 0.8 : 0, ease: EASE }}
              className="absolute inset-x-9 top-[242px] h-[520px] sm:left-[44%] sm:right-8 sm:top-12"
            >
              <Surface className="inset-0 px-6 pt-6 sm:px-7 sm:pt-7">
                <Sticker
                  src={foodSrc("taco")}
                  className="absolute -right-3 -top-5 size-[76px] rotate-6 sm:-right-5 sm:-top-7 sm:size-[104px]"
                />
                <p className="max-w-[9ch] font-serif text-[25px] font-bold leading-[1.15] tracking-tight sm:text-[30px]">
                  Crispy Potato Tacos
                </p>
                <Label className="mt-5 sm:mt-6">Ingredients</Label>
                <ul className="mt-1.5">
                  {TACO_INGREDIENTS.map((line) => (
                    <li
                      key={line}
                      className="flex items-center gap-3 py-2 text-[15px] sm:text-base"
                    >
                      <IngredientCheckbox checked={false} onChange={noop} />
                      {line}
                    </li>
                  ))}
                </ul>
                <Label className="mt-5">Steps</Label>
                <div className="mt-2.5 space-y-3 text-[15px] leading-6 sm:text-base">
                  {TACO_STEPS.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </Surface>
            </motion.div>
          </>
        );
      }}
    </Shot>
  );
}

function CrowdedPage({ popup }: { popup: boolean }) {
  return (
    <>
      <div className="flex h-10 items-center gap-1.5 bg-stone-100 px-4 dark:bg-stone-800">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="size-2.5 rounded-full bg-stone-300 dark:bg-stone-600" />
        ))}
        <span className="ml-2 text-[12px] text-stone-500 dark:text-stone-400">
          saucytuesday.com
        </span>
      </div>
      <div className="px-5 pt-5">
        <p className="font-serif text-[21px] font-bold leading-tight">
          How tacos
          <br />
          changed my life
        </p>
        <Lines widths={[62, 58, 64, 40]} />
        <div className="mt-5 flex h-[92px] items-center justify-center rounded-md bg-[#ffe9a8] text-[13px] font-medium text-[#7a5a00]">
          Advertisement
        </div>
        <Lines widths={[60, 64, 55, 62, 30]} />
        <Lines widths={[64, 57, 61]} />
      </div>
      <motion.div
        initial={false}
        animate={popup ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
        transition={{ duration: popup ? 0.25 : 0, ease: EASE }}
        className="absolute left-4 top-[122px] w-[210px] rounded-xl bg-white p-4 shadow-[0_0_0_1px_rgba(14,62,110,0.1),0_18px_36px_-10px_rgba(14,62,110,0.45)] sm:top-[290px] dark:bg-stone-800"
      >
        <p className="text-[15px] font-semibold">Wait! Before you go</p>
        <p className="mt-2.5 rounded-md bg-[#e5484d] py-1.5 text-center text-[13px] font-medium text-[#fff]">
          Join my newsletter
        </p>
      </motion.div>
    </>
  );
}

/** Stand-in for paragraphs nobody reads. */
function Lines({ widths }: { widths: number[] }) {
  return (
    <div className="mt-4 space-y-2.5">
      {widths.map((width, index) => (
        <span
          key={index}
          style={{ width: `${width * 1.5}%` }}
          className="block h-2 rounded-full bg-stone-200 dark:bg-stone-700"
        />
      ))}
    </div>
  );
}

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400",
        className
      )}
    >
      {children}
    </p>
  );
}

/* ── Two more people are coming: two more plates, three meatballs each ── */

const GUEST_BEATS = [1100, 1350] as const;
const MEATBALL_AMOUNTS = [
  { name: "Meatballs", before: 12, after: 18 },
  { name: "Cups of sauce", before: 2, after: 3 },
];

function GuestsPicture() {
  return (
    <Shot
      beats={GUEST_BEATS}
      fade={false}
      className={cn(ON_TILE, "max-[1120px]:h-[196px] min-[1120px]:h-full")}
    >
      {(step) => {
        const plates = 4 + step;
        const scaled = plates === 6;
        return (
          <div className="absolute inset-x-6 bottom-6 flex flex-col gap-4">
            <div className="flex justify-between">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <motion.span
                  key={index}
                  initial={false}
                  animate={index < plates ? { opacity: 1, x: 0 } : { opacity: 0, x: 28 }}
                  transition={{ duration: index < 4 || step === 0 ? 0 : 0.45, ease: EASE }}
                >
                  <Plate />
                </motion.span>
              ))}
            </div>
            <ul className="divide-y divide-stone-100 rounded-xl bg-white px-4 font-sans text-[15px] text-stone-900 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_8px_18px_-10px_rgba(0,0,0,0.25)] dark:divide-stone-700 dark:bg-stone-800 dark:text-stone-50">
              {MEATBALL_AMOUNTS.map(({ name, before, after }) => (
                <li key={name} className="flex h-11 items-center justify-between">
                  {name}
                  <motion.span
                    key={String(scaled)}
                    initial={scaled ? { opacity: 0, y: 8 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE }}
                    className={cn(
                      "text-[17px] font-semibold tabular-nums",
                      scaled && "text-[var(--color-blue)]"
                    )}
                  >
                    {scaled ? after : before}
                  </motion.span>
                </li>
              ))}
            </ul>
          </div>
        );
      }}
    </Shot>
  );
}

function Plate() {
  return (
    <svg viewBox="0 0 48 48" className="block size-11 drop-shadow-[0_3px_4px_rgba(0,0,0,0.12)]">
      <circle cx="24" cy="24" r="23" fill="#fff" />
      <circle cx="24" cy="24" r="16" fill="none" stroke="#e7e5e4" strokeWidth="1.5" />
      <circle cx="24" cy="18.5" r="5" fill="#a8562a" />
      <circle cx="18.5" cy="28" r="5" fill="#a8562a" />
      <circle cx="29.5" cy="28" r="5" fill="#a8562a" />
    </svg>
  );
}

/* ── It's on a card in the drawer: a photo of the card, then the saved recipe ── */

const CARD_BEATS = [1500, 2000] as const;

function CardPicture() {
  return (
    <Shot
      beats={CARD_BEATS}
      fade={false}
      className={cn(ON_TILE, "max-[1120px]:h-[184px] min-[1120px]:h-full")}
    >
      {(step) => (
        <>
          <div className="absolute left-1/2 top-3 h-[190px] w-[264px] -translate-x-1/2">
            <div
              className={cn(
                handwriting.className,
                "h-full -rotate-3 rounded-[3px] bg-[#fffdf5] px-5 pt-2 text-[21px] leading-[26px] text-[#2f3e6b] shadow-[0_1px_2px_rgba(0,0,0,0.12),0_14px_26px_-14px_rgba(0,0,0,0.4)]"
              )}
            >
              <p className="border-b-[1.5px] border-[#f0a3a3] pb-0.5 text-[25px] font-bold leading-[32px]">
                Grandma&rsquo;s Apple Pie
              </p>
              {["6 apples, the tart ones", "1 cup sugar", "cinnamon (lots!)"].map((line) => (
                <p key={line} className="border-b border-[#cfe0ee]">
                  {line}
                </p>
              ))}
            </div>
            <motion.span
              initial={false}
              animate={{ opacity: step === 1 ? [0, 0.9, 0] : 0 }}
              transition={{ duration: step === 1 ? 0.45 : 0 }}
              className="absolute inset-0 -rotate-3 rounded-[3px] bg-[#fff]"
            />
          </div>
          <motion.div
            initial={false}
            animate={step >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: step >= 2 ? 0.5 : 0, ease: EASE }}
            className="absolute inset-x-6 bottom-5 flex h-[52px] items-center gap-3 rounded-xl bg-white px-4 text-stone-900 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_14px_28px_-10px_rgba(0,0,0,0.35)] dark:bg-stone-800 dark:text-stone-50"
          >
            <FoodIcon food="pie" className="size-7" />
            <span className="whitespace-nowrap font-serif text-base font-semibold">
              Grandma&rsquo;s Apple Pie
            </span>
          </motion.div>
        </>
      )}
    </Shot>
  );
}

const PICTURES: Record<HomeCooksMoment["id"], () => ReactNode> = {
  tuesday: TuesdayPicture,
  guests: GuestsPicture,
  card: CardPicture,
};

/** Decorative: the moment's title and text say what the picture shows. */
export function HomeCooksPicture({ id }: { id: HomeCooksMoment["id"] }) {
  const Picture = PICTURES[id];
  return <Picture />;
}
