"use client";

import type { ReactNode } from "react";
import { ArrowUp, Minus, Plus } from "lucide-react";
import { FoodIcon, Sticker, foodSrc, type Food } from "@/components/FeatureThumbnails";
import { InlineSticker } from "@/components/NoteStickers";
import { Phone, Roll, Spinner, Stage, Window, type Act } from "@/components/heroes/stageshow";
import { ThreeRecipes } from "@/components/heroes/RecipeCards";
import {
  BoilPicture,
  ServePicture,
  SimmerPicture,
  SlicePicture,
} from "@/components/heroes/StepPictures";
import { BRAND_ICONS_BY_ID } from "@/lib/brand-icons";
import { EXAMPLE_RECIPES, formatMinutes, type ExampleRecipe } from "@/lib/example-recipes";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { HeroDirection } from "@/lib/homepage-layout";
import { cn } from "@/lib/utils";
import "./heroes.css";

/** Draft heroes that show the product. The pictures are decorative; the copy says what they show. */

const HEADLINE =
  "font-serif text-[clamp(34px,6.2vw,60px)] font-semibold leading-[1.24] tracking-[-0.02em] text-stone-950 dark:text-stone-50";
const TOKENS = {
  "--ss-font": "var(--font-family-sans)",
  "--ss-text-strong": "#1c1917",
  "--ss-text": "#78716c",
  "--ss-line": "#f0eeec",
  "--ss-radius-window": "20px",
};

function Copy({
  label,
  body,
  bodyClassName,
  children,
}: {
  label: string;
  body: string;
  bodyClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 text-center">
      <h1 className={HEADLINE}>
        <span className="sr-only">{label}</span>
        <span aria-hidden>{children}</span>
      </h1>
      <p
        className={cn(
          "mt-5 max-w-[29rem] text-balance font-sans text-lg leading-8 text-stone-500 dark:text-stone-400",
          bodyClassName
        )}
      >
        {body}
      </p>
    </div>
  );
}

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

/* ── 1. Sky: the page's blue at the top, fading to white, with a recipe dissolving into it ── */

type SkyState = { servings: number };
const SPAGHETTI: { name: string; food: Food; amount: (servings: number) => string }[] = [
  { name: "Spaghetti", food: "spaghetti", amount: (n) => `${n * 3} oz` },
  { name: "Cherry tomatoes", food: "tomato", amount: (n) => `${n} cups` },
  { name: "Garlic", food: "garlic", amount: (n) => `${n} cloves` },
  { name: "Olive oil", food: "olive-oil", amount: (n) => `${n} tbsp` },
  { name: "Parsley", food: "parsley", amount: (n) => `${n} sprigs` },
];

async function skyScript(a: Act<SkyState>) {
  await a.wait(1300);
  for (const servings of [5, 6]) {
    await a.click({ at: "more", x: 0.62, y: 0.66 });
    a.put({ servings });
    await a.wait(850);
  }
  a.mark("scaled");
  await a.wait(2300);
  for (const servings of [5, 4]) {
    await a.click({ at: "less", x: 0.62, y: 0.66 });
    a.put({ servings });
    await a.wait(850);
  }
  await a.move("rest");
  await a.wait(500);
}

function SkyHero() {
  return (
    <section className="hd-sky relative overflow-hidden pb-8 pt-[132px] sm:pt-[148px]">
      <Copy
        label="All your recipes, ready to cook"
        body="Save any recipe you find, for free. Mizen keeps the ingredients and the steps."
        bodyClassName="text-[#234d6e] dark:text-[#bcd9ef]"
      >
        All your <InlineSticker icon="book" rotate={-6} size={1.05} align={-0.22} /> recipes,
        <br />
        ready to <InlineSticker icon="pot" rotate={6} size={1.15} align={-0.3} /> cook
      </Copy>
      <div aria-hidden className="mx-auto mt-4 max-w-[1040px] sm:mt-3">
        <Stage<SkyState>
          width={1040}
          height={520}
          compact={{ below: 700, width: 390, height: 460 }}
          initial={{ servings: 4 }}
          poster={{ servings: 6 }}
          script={skyScript}
          cursor={{ at: "rest" }}
          accent="#18a1f7"
          tokens={TOKENS}
          className="hd-stage"
        >
          {(s, _rect, layout) => (
            <>
              <div className="hd-sky__mask">
                <Window lights="grey" className="hd-sky__window">
                  <div className="hd-sky__page">
                    <div className="hd-sky__head">
                      <div>
                        <div className="hd-title">Tomato Garlic Spaghetti</div>
                        <div className="hd-meta">25 min</div>
                      </div>
                      <div className="hd-stepper">
                        <span className="hd-stepper__button" data-target="less">
                          <Minus size={18} strokeWidth={2} />
                        </span>
                        <span className="hd-stepper__value">
                          <Roll>{`${s.servings} servings`}</Roll>
                        </span>
                        <span className="hd-stepper__button" data-target="more">
                          <Plus size={18} strokeWidth={2} />
                        </span>
                      </div>
                    </div>
                    <div className="hd-rows">
                      {SPAGHETTI.map(({ name, food, amount }, index) => (
                        <div key={name} className="hd-row">
                          <FoodIcon food={food} className="size-7" />
                          <span className="hd-row__name">{name}</span>
                          <span className="hd-row__amount">
                            <Roll align="end" delay={index * 50}>
                              {amount(s.servings)}
                            </Roll>
                          </span>
                        </div>
                      ))}
                    </div>
                    <span className="hd-sky__rest" data-target="rest" />
                  </div>
                </Window>
              </div>
              <Sticker
                src={BRAND_ICONS_BY_ID.tomato.src}
                className={cn(
                  "absolute rotate-12",
                  layout === "compact" ? "right-0 top-0 h-[76px]" : "right-[22px] top-0 h-[124px]"
                )}
              />
              {layout === "wide" && (
                <Sticker
                  src={BRAND_ICONS_BY_ID.whisk.src}
                  className="absolute left-[18px] top-[210px] h-[132px] -rotate-12"
                />
              )}
            </>
          )}
        </Stage>
      </div>
    </section>
  );
}

/* ── 1b. Sky, prep to cook: the same scene on the recipe's two tabs, with a picture per step ── */

type CookState = { tab: "prep" | "cook"; checked: number; step: number };
const COOK_STEPS: { title: string; detail: string; Picture: () => ReactNode }[] = [
  {
    title: "Slice the garlic",
    detail: "Slice 4 cloves as thin as you can.",
    Picture: SlicePicture,
  },
  {
    title: "Boil the spaghetti",
    detail: "Cook 12 oz in salted water for 9 minutes.",
    Picture: BoilPicture,
  },
  {
    title: "Simmer the tomatoes",
    detail: "Add 4 cups and stir until they burst.",
    Picture: SimmerPicture,
  },
  {
    title: "Toss and serve",
    detail: "Mix in the pasta and top with parsley.",
    Picture: () => <ServePicture />,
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

function RecipeTabs({ active, targets = true }: { active: "prep" | "cook"; targets?: boolean }) {
  return (
    <div className="hd-cook__tabs">
      {(["prep", "cook"] as const).map((tab) => (
        <span
          key={tab}
          data-target={targets ? tab : undefined}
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
      <span className="hd-row__amount">{amount(4)}</span>
    </div>
  ));
}

function CookSteps({ step }: { step: number }) {
  return (
    <div
      className="hd-cook__steps"
      style={{ transform: `translateY(calc(var(--hd-step) * ${-step}))` }}
    >
      {COOK_STEPS.map(({ title, detail, Picture }, index) => (
        <div key={title} className="hd-step">
          <div className="hd-step__copy">
            <div className="hd-step__title">
              {index + 1}. {title}
            </div>
            <div className="hd-step__detail">{detail}</div>
          </div>
          <Picture />
        </div>
      ))}
    </div>
  );
}

function CookHero() {
  return (
    <section className="hd-sky relative overflow-hidden pb-8 pt-[132px] sm:pt-[148px]">
      <Copy
        label="All your recipes, ready to cook"
        body="Save any recipe you find, for free. Prep the ingredients, then cook step by step."
        bodyClassName="text-[#234d6e] dark:text-[#bcd9ef]"
      >
        All your <InlineSticker icon="book" rotate={-6} size={1.05} align={-0.22} /> recipes,
        <br />
        ready to <InlineSticker icon="pot" rotate={6} size={1.15} align={-0.3} /> cook
      </Copy>
      <div aria-hidden className="mx-auto mt-4 max-w-[1040px] sm:mt-3">
        <Stage<CookState>
          width={1040}
          height={560}
          compact={{ below: 700, width: 390, height: 560 }}
          initial={{ tab: "prep", checked: 0, step: 0 }}
          poster={{ tab: "cook", checked: 2, step: 0 }}
          script={cookScript}
          cursor={{ at: "rest" }}
          accent="#18a1f7"
          tokens={TOKENS}
          className="hd-stage hd-cook"
        >
          {(s, _rect, layout) => (
            <>
              <div className="hd-sky__mask">
                <Window lights="grey" className="hd-sky__window">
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
                className={cn(
                  "absolute rotate-12",
                  layout === "compact"
                    ? "right-0 top-0 h-[76px]"
                    : "right-[6px] top-[-6px] h-[112px]"
                )}
              />
              {layout === "wide" && (
                <Sticker
                  src={BRAND_ICONS_BY_ID.whisk.src}
                  className="absolute left-[6px] top-[230px] h-[132px] -rotate-12"
                />
              )}
            </>
          )}
        </Stage>
      </div>
    </section>
  );
}

/* ── 1c. Sky, window and phone: prep from the window, cook from the phone ── */

async function devicesScript(a: Act<CookState>) {
  // The phone-width design has no window, so its phone goes through both tabs.
  if (a.layout === "compact") return cookScript(a);
  await a.wait(900);
  for (const checked of [1, 2, 3]) {
    await a.click(`check-${checked - 1}`);
    a.put({ checked });
    await a.wait(350);
  }
  await a.move("rest");
  await a.wait(500);
  a.mark("phone");
  for (const step of [1, 2, 3]) {
    a.put({ step });
    await a.wait(2000);
  }
  a.put({ step: 0 });
  await a.wait(900);
  for (const checked of [2, 1, 0]) {
    await a.click(`check-${checked}`);
    a.put({ checked });
    await a.wait(200);
  }
  await a.move("rest");
  await a.wait(500);
}

function DevicesHero() {
  // Same width as the stage's compact design, where the only screen is a phone's.
  const touch = useMediaQuery("(max-width: 699px)");
  return (
    <section className="hd-sky relative overflow-hidden pb-8 pt-[132px] sm:pt-[148px]">
      <Copy
        label="All your recipes, ready to cook"
        body="Save any recipe you find, for free. Prep the ingredients, then cook from your phone."
        bodyClassName="text-[#234d6e] dark:text-[#bcd9ef]"
      >
        All your <InlineSticker icon="book" rotate={-6} size={1.05} align={-0.22} /> recipes,
        <br />
        ready to <InlineSticker icon="pot" rotate={6} size={1.15} align={-0.3} /> cook
      </Copy>
      <div aria-hidden className="mx-auto mt-4 max-w-[1040px] sm:mt-3">
        <Stage<CookState>
          width={1040}
          height={580}
          compact={{ below: 700, width: 390, height: 580 }}
          initial={{ tab: "prep", checked: 0, step: 0 }}
          poster={{ tab: "cook", checked: 3, step: 0 }}
          script={devicesScript}
          cursor={{ at: "rest", style: touch ? "touch" : "real" }}
          accent="#18a1f7"
          tokens={TOKENS}
          className="hd-stage hd-cook hd-devices"
        >
          {(s, _rect, layout) => {
            const wide = layout === "wide";
            const tab = wide ? "cook" : s.tab;
            return (
              <>
                <div className="hd-sky__mask">
                  {wide && (
                    <Window lights="grey" className="hd-sky__window">
                      <div className="hd-cook__head">
                        <div>
                          <div className="hd-title">Tomato Garlic Spaghetti</div>
                          <div className="hd-meta">25 min, serves 4</div>
                        </div>
                        <RecipeTabs active="prep" targets={false} />
                      </div>
                      <div className="hd-cook__view">
                        <div className="hd-cook__panel" data-open>
                          <PrepRows checked={s.checked} />
                        </div>
                        <span className="hd-cook__rest" data-target="rest" />
                      </div>
                    </Window>
                  )}
                  <Phone width={wide ? 300 : 326} className="hd-devices__phone">
                    <div className="hd-cook__head">
                      <div className="hd-title">Tomato Garlic Spaghetti</div>
                      <div className="hd-meta">25 min, serves 4</div>
                      <RecipeTabs active={tab} targets={!wide} />
                    </div>
                    <div className="hd-cook__view">
                      {!wide && (
                        <div className="hd-cook__panel" data-open={tab === "prep" || undefined}>
                          <PrepRows checked={s.checked} />
                        </div>
                      )}
                      <div className="hd-cook__panel" data-open={tab === "cook" || undefined}>
                        <CookSteps step={s.step} />
                      </div>
                      {!wide && <span className="hd-cook__rest" data-target="rest" />}
                    </div>
                  </Phone>
                </div>
                <Sticker
                  src={BRAND_ICONS_BY_ID.tomato.src}
                  className={cn(
                    "absolute -rotate-12",
                    wide ? "left-[-56px] top-[330px] h-[108px]" : "left-[-8px] top-[330px] h-[62px]"
                  )}
                />
              </>
            );
          }}
        </Stage>
      </div>
    </section>
  );
}

/* ── 1d and 1e. Sky, three recipes: as cards, or as cookbooks ── */

function RecipesHero({ children }: { children: ReactNode }) {
  return (
    <section className="hd-sky relative overflow-hidden pb-16 pt-[132px] sm:pb-20 sm:pt-[148px]">
      <Copy
        label="All your recipes, ready to cook"
        body="Save any recipe you find, for free. Mizen keeps the ingredients and the steps."
        bodyClassName="text-[#234d6e] dark:text-[#bcd9ef]"
      >
        All your <InlineSticker icon="book" rotate={-6} size={1.05} align={-0.22} /> recipes,
        <br />
        ready to <InlineSticker icon="pot" rotate={6} size={1.15} align={-0.3} /> cook
      </Copy>
      <div aria-hidden className="hd-moving mt-12 sm:mt-14">
        {children}
      </div>
    </section>
  );
}

const CardsHero = () => (
  <RecipesHero>
    <ThreeRecipes as="cards" />
  </RecipesHero>
);
const BooksHero = () => (
  <RecipesHero>
    <ThreeRecipes as="books" />
  </RecipesHero>
);

/* ── 2. Paste a link: the add bar is the hero, and each link lands as a recipe under it ── */

const recipe = (title: string) => EXAMPLE_RECIPES.find((item) => item.title === title)!;
const PASTED = [
  { link: "bigpotlittlepot.com/lemon-orzo-soup", recipe: recipe("Lemon Orzo Soup") },
  { link: "saucytuesday.com/potato-tacos", recipe: recipe("Crispy Potato Tacos") },
];
type Place = "above" | "here" | "below";
type PasteState = { text: string; typing: boolean; busy: boolean; cards: [Place, Place] };

async function pasteScript(a: Act<PasteState>) {
  await a.wait(1400);
  for (const index of [0, 1] as const) {
    a.put({ typing: true });
    await a.type("text", PASTED[index].link, { interval: 28 });
    await a.wait(250);
    await a.click({ at: "add", x: 0.66, y: 0.7 });
    a.put({ busy: true, typing: false });
    await a.wait(800);
    // The old recipe drops away as the new one comes out from under the bar.
    a.mark(`lands-${index}`);
    a.put({ text: "", busy: false, cards: index === 0 ? ["here", "below"] : ["below", "here"] });
    await a.wait(900);
    await a.snap({ cards: index === 0 ? ["here", "above"] : ["above", "here"] });
    await a.wait(1900);
  }
}

function PasteCard({ item, place }: { item: ExampleRecipe; place: Place }) {
  return (
    <div className="hd-card" data-place={place}>
      <div className={cn("hd-card__art", item.color)}>
        <Sticker src={foodSrc(item.food)} className="hd-card__dish -rotate-6" />
      </div>
      <div className="hd-card__body">
        <div className="hd-title hd-title--card">{item.title}</div>
        <div className="hd-meta">
          {formatMinutes(item.minutes)}, serves {item.servings}
        </div>
        <div className="hd-rows hd-rows--card">
          {item.ingredients.map(({ name, amount }) => (
            <div key={name} className="hd-row">
              <Tick on={false} />
              <span className="hd-row__name">{name}</span>
              <span className="hd-row__amount">{amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PasteHero() {
  return (
    <section className="relative overflow-hidden pt-[132px] sm:pt-[148px]">
      <Copy
        label="Paste a link. Start cooking."
        body="Mizen turns any recipe page into clean ingredients and clear steps. It’s free."
      >
        Paste a link.
        <br />
        Start <InlineSticker icon="pot" rotate={6} size={1.15} align={-0.3} /> cooking.
      </Copy>
      <div aria-hidden className="mx-auto mt-10 max-w-[760px] sm:mt-12">
        <Stage<PasteState>
          width={760}
          height={500}
          compact={{ below: 640, width: 390, height: 470 }}
          initial={{ text: "", typing: false, busy: false, cards: ["above", "here"] }}
          script={pasteScript}
          cursor={{ at: { at: "add", x: 0.6, y: 1.9 } }}
          accent="#18a1f7"
          tokens={TOKENS}
          className="hd-stage hd-paste"
        >
          {(s) => (
            <>
              <div className="hd-paste__mask">
                {PASTED.map(({ recipe: item }, index) => (
                  <PasteCard key={item.title} item={item} place={s.cards[index as 0 | 1]} />
                ))}
              </div>
              <div className="hd-bar" data-active={s.typing || s.busy || undefined}>
                <span className="hd-bar__text" data-target="field" data-cursor="ibeam">
                  {s.text ? <span>{s.text}</span> : null}
                  {s.typing && <span className="hd-bar__caret" />}
                  {!s.text && !s.typing && (
                    <span className="hd-bar__placeholder">Paste a recipe link</span>
                  )}
                </span>
                <span
                  className="hd-bar__button"
                  data-target="add"
                  data-ready={Boolean(s.text) || undefined}
                >
                  {s.busy ? <Spinner size={20} /> : <ArrowUp size={22} strokeWidth={2.25} />}
                </span>
              </div>
            </>
          )}
        </Stage>
      </div>
    </section>
  );
}

/* ── 3. Three phones: three different recipes in the same layout, on the page's blue tile ── */

type PhonesState = { checked: number };
async function phonesScript(a: Act<PhonesState>) {
  await a.wait(1100);
  for (const checked of [1, 2, 3]) {
    a.put({ checked });
    await a.wait(750);
  }
  await a.wait(1200);
}

function RecipePhone({
  item,
  width,
  checked = 0,
  className,
}: {
  item: ExampleRecipe;
  width: number;
  checked?: number;
  className?: string;
}) {
  return (
    <Phone width={width} className={className}>
      <div className={cn("hd-phone__art", item.color)}>
        <Sticker src={foodSrc(item.food)} className="hd-phone__dish -rotate-6" />
      </div>
      <div className="hd-phone__body">
        <div className="hd-title hd-title--phone">{item.title}</div>
        <div className="hd-meta hd-meta--phone">
          {formatMinutes(item.minutes)}, serves {item.servings}
        </div>
        <div className="hd-rows hd-rows--phone">
          {item.ingredients.map(({ name, amount }, index) => (
            <div key={name} className="hd-row" data-done={index < checked || undefined}>
              <Tick on={index < checked} size={24} />
              <span className="hd-row__name">{name}</span>
              <span className="hd-row__amount">{amount}</span>
            </div>
          ))}
        </div>
      </div>
    </Phone>
  );
}

function PhonesHero() {
  return (
    <section className="relative pt-[132px] sm:pt-[148px]">
      <Copy
        label="Every recipe, same format."
        body="A free home for every recipe you find online. Clean ingredients, clear steps."
      >
        Every <InlineSticker icon="book" rotate={-6} size={1.05} align={-0.22} /> recipe,
        <br />
        same format.
      </Copy>
      <div aria-hidden className="mx-auto mt-10 max-w-[1200px] px-4 sm:mt-12 sm:px-8">
        <Stage<PhonesState>
          width={1136}
          height={520}
          compact={{ below: 700, width: 358, height: 480 }}
          initial={{ checked: 0 }}
          poster={{ checked: 3 }}
          script={phonesScript}
          play="once"
          accent="#18a1f7"
          tokens={TOKENS}
          className="hd-stage hd-phones"
        >
          {(s, _rect, layout) => (
            <>
              {layout === "wide" && (
                <>
                  <RecipePhone
                    item={recipe("Crispy Potato Tacos")}
                    width={310}
                    className="hd-phones__left"
                  />
                  <RecipePhone
                    item={recipe("Lemon Orzo Soup")}
                    width={310}
                    className="hd-phones__right"
                  />
                </>
              )}
              <RecipePhone
                item={recipe("Lemon Salmon")}
                width={layout === "compact" ? 300 : 340}
                checked={s.checked}
                className="hd-phones__center"
              />
            </>
          )}
        </Stage>
      </div>
    </section>
  );
}

const HEROES: Record<Exclude<HeroDirection, "current">, () => ReactNode> = {
  sky: SkyHero,
  cook: CookHero,
  devices: DevicesHero,
  cards: CardsHero,
  books: BooksHero,
  paste: PasteHero,
  phones: PhonesHero,
};

export function HeroDirections({ direction }: { direction: Exclude<HeroDirection, "current"> }) {
  const Hero = HEROES[direction];
  return <Hero />;
}
