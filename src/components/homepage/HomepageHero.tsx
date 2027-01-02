"use client";

import { useContext, type ReactNode, type Ref } from "react";
import { FoodIcon, Sticker, type Food } from "@/components/homepage/AppPictures";
import { SwapSticker } from "@/components/NoteStickers";
import { MotionSpeed } from "@/components/homepage/motion-speed";
import { Stage, Window, type Act } from "@/components/homepage/stageshow";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import { PRODUCT_COPY } from "@/lib/product-copy";
import { STEP_PHOTOS } from "@/lib/step-photos";
import "./homepage.css";

/**
 * The hero: a recipe going from its Prep tab to its Cook tab, on a sky that fades into the page.
 * The picture is decorative; the copy says what it shows.
 */

const TOKENS = {
  "--ss-font": "var(--font-family-sans)",
  "--ss-text-strong": "#1c1917",
  "--ss-text": "#78716c",
  "--ss-line": "#f0eeec",
  "--ss-radius-window": "var(--home-window-radius, 16px)",
};

function Tick({ on, size = 20 }: { on: boolean; size?: number }) {
  return (
    <span className="hd-tick" data-on={on || undefined} style={{ width: size, height: size }}>
      <svg viewBox="0 0 12 12" fill="none" aria-hidden>
        <path
          d="M2.5 6.2 5 8.5l4.5-5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

const SPAGHETTI: { name: string; food: Food; amount: string }[] = [
  { name: "Spaghetti", food: "spaghetti", amount: "12 oz" },
  { name: "Cherry tomatoes", food: "cherry-tomato", amount: "4 cups" },
  { name: "Garlic", food: "garlic", amount: "4 cloves" },
  { name: "Olive oil", food: "olive-oil", amount: "4 tbsp" },
  { name: "Parsley", food: "parsley", amount: "4 sprigs" },
];

type CookState = { tab: "prep" | "cook"; checked: number; step: number };
const COOK_STEPS: { title: string; detail: string; photo: string }[] = [
  {
    title: "Chop the garlic",
    detail: "Chop 4 cloves as fine as you can.",
    photo: STEP_PHOTOS.garlic,
  },
  {
    title: "Boil the spaghetti",
    detail: "Cook 12 oz in salted water for 9 minutes.",
    photo: STEP_PHOTOS.spaghetti,
  },
  {
    title: "Simmer the tomatoes",
    detail: "Add 4 cups and stir until they burst.",
    photo: STEP_PHOTOS.tomatoes,
  },
  {
    title: "Toss and serve",
    detail: "Mix in the pasta and top with parsley.",
    photo: STEP_PHOTOS.serve,
  },
];

async function cookScript(a: Act<CookState>) {
  await a.wait(900);
  for (const checked of [1, 2]) {
    await a.click(`check-${checked - 1}`);
    a.put({ checked });
    await a.wait(350);
  }
  await a.click({ at: "cook", x: 0.6, y: 0.65 });
  a.put({ tab: "cook" });
  a.mark("cook");
  await a.move("rest");
  await a.wait(1700);
  for (const step of [1, 2]) {
    a.put({ step });
    await a.wait(2000);
  }
  // Prep is out of sight here, so its checks clear unseen before the tab comes back.
  a.put({ checked: 0 });
  await a.click({ at: "prep", x: 0.6, y: 0.65 });
  a.put({ tab: "prep" });
  await a.wait(300);
  a.put({ step: 0 });
  await a.move("rest");
  await a.wait(500);
}

function RecipeTabs({ active }: { active: "prep" | "cook" }) {
  return (
    <div className="hd-cook__tabs">
      {(["prep", "cook"] as const).map((tab) => (
        <span
          key={tab}
          data-target={tab}
          data-state={active === tab ? "active" : "inactive"}
          className="folder-tab-trigger hd-cook__tab"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            src={BRAND_ICONS_BY_ID[tab === "prep" ? "knife" : "pan"].src}
            draggable={false}
          />
          {tab === "prep" ? "Prep" : "Cook"}
        </span>
      ))}
    </div>
  );
}

function PrepRows({ checked }: { checked: number }) {
  return SPAGHETTI.map(({ name, food, amount }, index) => (
    <div key={name} className="hd-row" data-done={index < checked || undefined}>
      <span data-target={`check-${index}`} className="flex">
        <Tick on={index < checked} size={22} />
      </span>
      <FoodIcon food={food} className="size-7" />
      <span className="hd-row__name">{name}</span>
      <span className="hd-row__amount">{amount}</span>
    </div>
  ));
}

function CookSteps({ step }: { step: number }) {
  return (
    <div
      className="hd-cook__steps"
      style={{ transform: `translateY(calc(var(--hd-step) * ${-step}))` }}
    >
      {COOK_STEPS.map(({ title, detail, photo }, index) => (
        <div key={title} className="hd-step">
          <div className="hd-step__copy">
            <div className="hd-step__title">
              {index + 1}. {title}
            </div>
            <div className="hd-step__detail">{detail}</div>
          </div>
          {/* Out of sight until the Cook tab opens, so they wait behind the rest of the page. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            src={photo}
            fetchPriority="low"
            draggable={false}
            className="hd-step__art object-cover"
          />
        </div>
      ))}
    </div>
  );
}

export function HomepageHero({
  ref,
  action,
}: {
  ref?: Ref<HTMLElement>;
  /** The button under the copy. */
  action?: ReactNode;
}) {
  const speed = useContext(MotionSpeed);
  return (
    <section ref={ref} className="hd-sky relative overflow-hidden pb-8 pt-[132px] sm:pt-[148px]">
      <div className="flex flex-col items-center px-6 text-center">
        <h1 className="font-serif text-[clamp(26px,7.8vw,54px)] font-semibold leading-[1.2] tracking-[-0.02em] text-stone-950">
          <span className="sr-only">{PRODUCT_COPY.heroHeading}</span>
          <span aria-hidden>
            The{" "}
            <SwapSticker
              icon="book"
              swaps={["pasta", "ramen", "dumplings"]}
              rotate={-6}
              size={1.05}
              align={-0.22}
            />{" "}
            recipe app
            <br />
            made for{" "}
            <SwapSticker
              icon="pot"
              swaps={["saucepan", "wooden-spoon", "spatula"]}
              rotate={6}
              size={1.15}
              align={-0.3}
            />{" "}
            cooking
          </span>
        </h1>
        <p className="mt-5 max-w-[29rem] text-balance font-sans text-lg leading-8 text-[#234d6e]">
          {PRODUCT_COPY.heroBody}
        </p>
        {action}
      </div>
      <div aria-hidden className="mx-auto mt-4 max-w-[1040px] sm:mt-3">
        <Stage<CookState>
          width={1040}
          height={560}
          compact={{ below: 700, width: 390, height: 560 }}
          initial={{ tab: "prep", checked: 0, step: 0 }}
          poster={{ tab: "cook", checked: 2, step: 0 }}
          script={cookScript}
          speed={speed}
          cursor={{ at: "rest" }}
          accent="#18a1f7"
          tokens={TOKENS}
          className="hd-stage hd-cook"
        >
          {(s) => (
            <>
              <div className="hd-sky__mask">
                <Window className="hd-sky__window">
                  <div className="hd-cook__head">
                    <div>
                      <div className="hd-title">Tomato Garlic Spaghetti</div>
                      <div className="hd-meta">25 min, serves 4</div>
                    </div>
                    <RecipeTabs active={s.tab} />
                  </div>
                  <div className="hd-cook__view">
                    <div className="hd-cook__panel" data-open={s.tab === "prep" || undefined}>
                      <PrepRows checked={s.checked} />
                    </div>
                    <div className="hd-cook__panel" data-open={s.tab === "cook" || undefined}>
                      <CookSteps step={s.step} />
                    </div>
                    <span className="hd-cook__rest" data-target="rest" />
                  </div>
                </Window>
              </div>
              <Sticker
                src={BRAND_ICONS_BY_ID.tomato.src}
                className="hd-float absolute right-[6px] top-[-6px] h-[112px] rotate-12 max-[699px]:right-0 max-[699px]:top-0 max-[699px]:h-[76px]"
              />
              <Sticker
                src={BRAND_ICONS_BY_ID.whisk.src}
                className="hd-float absolute left-[6px] top-[230px] h-[132px] -rotate-12 max-[699px]:hidden"
              />
            </>
          )}
        </Stage>
      </div>
    </section>
  );
}
