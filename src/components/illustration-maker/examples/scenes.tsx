"use client";

import {
  Fragment,
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { EmptyState } from "@/components/EmptyState";
import { IngredientList } from "@/components/IngredientList";
import { PublicBrand } from "@/components/PublicHeader";
import { RecipeDesktopTabsBar, type RecipeTabValue } from "@/components/RecipeDesktopTabsBar";
import { RecipeHeader } from "@/components/RecipeHeader";
import { StepList } from "@/components/StepList";
import { TONES, swatch, toLabel } from "@/lib/illustration-maker";
import { findIngredientIcon, ingredientIcon } from "@/lib/ingredient-icon";
import { ingredientMentions } from "@/lib/ingredient-mentions";
import { SUNSET_COPY } from "@/lib/sunset";
import { sunsetPaletteStyle } from "@/lib/sunset-edge-colors";
import {
  peekStickerArt,
  requestStickerArt,
  stickerArtKey,
  subscribeStickerArt,
} from "@/lib/sticker-art";
import type { ParsedRecipe } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SAMPLES, type Sample } from "./recipes";

const src = (icon: string) => `/assets/illustrations/${icon}.svg`;
const iconFor = (ingredient: string) => src(ingredientIcon(ingredient));

function Art({
  icon,
  size,
  className,
  style,
}: {
  icon: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src(icon)}
      alt=""
      width={size ?? 128}
      height={size ?? 128}
      draggable={false}
      className={cn("shrink-0", className)}
      style={size ? { width: size, height: size, ...style } : style}
    />
  );
}

/** The background behind every page of the app. */
const AppPage = ({ className, children }: { className?: string; children: ReactNode }) => (
  <div className={cn("min-h-screen bg-[#FAFAF9] dark:bg-stone-950", className)}>{children}</div>
);

/* ------------------------------------------------------------- recipes */

const PHONE_TABS = [
  { id: "prep", label: "Prep", src: "/assets/icon-prep.png" },
  { id: "cook", label: "Cook", src: "/assets/icon-cook.svg" },
] as const;

/** The text of a step, with each ingredient's icon in front of its name. */
function WithIcons({ text, ingredients }: { text: string; ingredients: string[] }) {
  const mentions = ingredientMentions(text, ingredients);
  return (
    <>
      {mentions.map(({ start, end, icon }, index) => {
        const [first] = text.slice(start, end).split(/\s/);
        return (
          <Fragment key={start}>
            {text.slice(mentions[index - 1]?.end ?? 0, start)}
            {/* Keeps the icon on the same line as the word it belongs to. */}
            <span className="whitespace-nowrap">
              <Art icon={icon} className="mr-[0.2em] inline size-[1.4em] align-[-0.35em]" />
              {first}
            </span>
            {text.slice(start + first.length, end)}
          </Fragment>
        );
      })}
      {text.slice(mentions.at(-1)?.end ?? 0)}
    </>
  );
}

/** The recipe page with ingredient icons, without the parts that need a saved recipe. */
function RecipeScreen({ recipe, inline }: { recipe: ParsedRecipe; inline: boolean }) {
  const [tab, setTab] = useState<RecipeTabValue>("prep");
  // The switch only changes the directions, so using it goes there.
  const [was, setWas] = useState(inline);
  if (was !== inline) {
    setWas(inline);
    setTab("cook");
  }
  const names = recipe.ingredients.flatMap(({ ingredients }) =>
    ingredients.map(({ ingredient }) => ingredient)
  );
  const nothing = () => {};
  return (
    <AppPage>
      <div className="mx-auto w-full max-w-[800px] px-6 pb-8 pt-6 md:px-3 md:pt-8">
        <div className="pb-5 md:pb-8">
          <RecipeHeader recipe={recipe} />
        </div>
        <RecipeDesktopTabsBar
          recipe={recipe}
          activeTab={tab}
          onTabChange={setTab}
          isConverted={false}
          recipeUnitSystem="imperial"
          unitSystem="original"
          onUnitSystemChange={nothing}
          copied={false}
          onCopyRecipe={nothing}
          onShare={nothing}
        />
        <div
          className={cn(
            "pb-28 md:rounded-b-lg md:border md:border-stone-200 md:bg-white md:px-6 md:py-5 md:dark:border-stone-700 md:dark:bg-stone-900",
            tab === "prep" ? "md:rounded-tr-lg" : "md:rounded-t-lg"
          )}
        >
          {tab === "prep" ? (
            <IngredientList key={recipe.title} groups={recipe.ingredients} iconFor={iconFor} />
          ) : (
            <StepList
              key={recipe.title}
              steps={recipe.instructions}
              iconFor={inline ? undefined : iconFor}
              renderDetail={
                inline ? (detail) => <WithIcons text={detail} ingredients={names} /> : undefined
              }
            />
          )}
        </div>
      </div>
      <div className="pointer-events-none fixed inset-x-0 bottom-8 flex justify-center md:hidden">
        <div className="pointer-events-auto flex gap-1 rounded-full border border-[var(--color-border-light)]/80 bg-[var(--color-surface)]/95 p-2.5 shadow-[0_12px_34px_rgba(0,0,0,0.08)] backdrop-blur-md dark:border-stone-700 dark:bg-stone-900/95">
          {PHONE_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "inline-flex h-12 min-w-16 items-center justify-center rounded-full px-4",
                tab === item.id && "bg-stone-100 dark:bg-stone-800"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt="" className="size-6" />
            </button>
          ))}
        </div>
      </div>
    </AppPage>
  );
}

/** The saved recipes, each with a picture in place of the website's icon. */
function RecipeRows({ samples }: { samples: Sample[] }) {
  return (
    <AppPage className="px-6 py-8">
      <div className="mx-auto max-w-3xl">
        <h2 className="pb-2 font-sans text-xs font-medium text-stone-400 dark:text-stone-500">
          Today
        </h2>
        {samples.map(({ id, icon, recipe }) => (
          <div
            key={id}
            className="-mx-3 flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-stone-200/60 dark:hover:bg-stone-700/35"
          >
            <Art icon={icon} size={40} />
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-semibold leading-snug text-stone-900 dark:text-stone-50">
                {recipe.title}
              </p>
              <p className="truncate text-xs text-stone-400 dark:text-stone-500">
                {recipe.author ?? "Text recipe"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </AppPage>
  );
}

const ShareImage = ({ sample: { recipe, icon } }: { sample: Sample }) => (
  <div className="flex h-screen items-center gap-16 bg-[#FAFAF9] px-20 dark:bg-stone-950">
    <div className="min-w-0 flex-1">
      <div className="mb-10 origin-left scale-150">
        <PublicBrand />
      </div>
      <p className="line-clamp-4 text-balance font-serif text-6xl font-bold leading-[1.15] tracking-tight text-stone-900 dark:text-stone-50">
        {recipe.title}
      </p>
    </div>
    <Art icon={icon} size={400} />
  </div>
);

/* --------------------------------------------------------------- icons */

const IngredientIcons = ({ recipe }: { recipe: ParsedRecipe }) => (
  <AppPage className="px-6 py-8">
    <div className="mx-auto max-w-2xl">
      <IngredientList groups={recipe.ingredients} iconFor={iconFor} />
    </div>
  </AppPage>
);

/** Every ingredient as a tile. The ones without an icon of their own say so. */
function IngredientTiles({ recipe }: { recipe: ParsedRecipe }) {
  const all = recipe.ingredients.flatMap(({ ingredients }) => ingredients);
  return (
    <AppPage className="px-6 py-8">
      <ul className="mx-auto grid max-w-3xl grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-3">
        {all.map(({ ingredient, amount, units }, index) => (
          <li
            key={index}
            className="flex min-w-0 flex-col items-center rounded-2xl bg-white p-3 text-center dark:bg-stone-900"
          >
            <Art icon={ingredientIcon(ingredient)} size={72} />
            <span className="mt-2 line-clamp-2 text-sm font-medium capitalize leading-tight">
              {ingredient}
            </span>
            <span className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
              {findIngredientIcon(ingredient) ? `${amount} ${units}`.trim() : "No icon yet"}
            </span>
          </li>
        ))}
      </ul>
    </AppPage>
  );
}

const SIZES = [16, 20, 24, 32, 48, 64, 96, 128];
const Sizes = ({ icon }: { icon: string }) => (
  <div className="flex h-screen flex-col">
    {["bg-[#fff] text-[#57534e]", "bg-[#1c1917] text-[#a8a29e]"].map((style) => (
      <div
        key={style}
        className={cn(
          "flex flex-1 flex-wrap items-end content-center justify-center gap-x-6 gap-y-4 p-6",
          style
        )}
      >
        {SIZES.map((size) => (
          <div key={size} className="flex flex-col items-center gap-2 text-xs tabular-nums">
            <Art icon={icon} size={size} />
            {size}
          </div>
        ))}
      </div>
    ))}
  </div>
);

const OnColor = ({ icon }: { icon: string }) => (
  <div className="grid min-h-screen auto-rows-fr grid-cols-3 sm:grid-cols-5">
    {["white", ...TONES].map((tone) => (
      <div
        key={tone}
        title={tone === "white" ? "White" : toLabel(tone)}
        className="flex min-h-28 items-center justify-center p-3"
        style={{ background: tone === "white" ? "#fff" : swatch(tone) }}
      >
        <Art icon={icon} size={88} />
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------ branding */

const Homepage = ({ icons: [first, second] }: { icons: string[] }) => (
  <div
    style={sunsetPaletteStyle}
    className="relative min-h-screen bg-[var(--sunset-base-light)] dark:bg-[var(--sunset-base-dark)]"
  >
    <div className="absolute inset-0 bg-[image:var(--sunset-sky)] dark:hidden" />
    <div className="relative px-6 pt-5 sm:px-8">
      <PublicBrand />
    </div>
    <div className="relative mx-auto max-w-xl px-6 pt-[18vh] sm:px-8">
      <h1 className="flex flex-col items-start gap-1 font-serif text-[clamp(32px,9vw,52px)] font-bold leading-[1.25] tracking-[-0.02em] text-stone-900 dark:text-stone-100">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          Every recipe, <Art icon={first} className="size-[1.2em]" />
        </span>
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          same <Art icon={second} className="size-[1.2em]" /> format.
        </span>
      </h1>
      <p className="mt-4 max-w-[26rem] text-balance text-base leading-relaxed text-stone-500 dark:text-stone-400">
        {SUNSET_COPY.homepageSub}
      </p>
    </div>
  </div>
);

const Loading = ({ icons }: { icons: string[] }) => (
  <AppPage className="flex items-center justify-center">
    <div className="flex items-end gap-[4vw]">
      {icons.map((icon, index) => (
        <Art key={index} icon={icon} className="size-[clamp(56px,16vw,120px)]" />
      ))}
    </div>
  </AppPage>
);

const Empty = ({ variant, icon }: { variant: "recipes" | "search" | "notFound"; icon: string }) => (
  <AppPage className="flex items-center justify-center">
    <EmptyState variant={variant} illustration={src(icon)} />
  </AppPage>
);

const TILE = "size-[60px] rounded-[14px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]";
/** The app's icon now, beside the same tile with an illustration in it. */
const AppIcon = ({ icon }: { icon: string }) => (
  <div className="min-h-screen bg-[linear-gradient(160deg,#9fd0f5,#f6d9c4)] px-7 pt-16 dark:bg-[linear-gradient(160deg,#17304a,#3b2a33)]">
    <div className="mx-auto grid max-w-sm grid-cols-4 gap-x-5 gap-y-6 text-center text-xs font-medium text-[#1c1917] dark:text-[#fff]">
      <div className="flex flex-col items-center gap-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/apple-touch-icon.png" alt="" className={TILE} />
        Now
      </div>
      {["#ffffff", swatch("sky"), swatch("cream"), swatch("yolk"), swatch("charcoal")].map(
        (background) => (
          <div key={background} className="flex flex-col items-center gap-1.5">
            <span className={cn(TILE, "flex items-center justify-center")} style={{ background }}>
              <Art icon={icon} size={46} />
            </span>
            Mizen
          </div>
        )
      )}
      {Array.from({ length: 6 }, (_, index) => (
        <span key={index} className={cn(TILE, "mx-auto bg-[#fff]/35 dark:bg-[#fff]/10")} />
      ))}
    </div>
  </div>
);

const BrowserTab = ({ icon, title }: { icon: string; title: string }) => (
  <div className="h-screen bg-stone-200 pt-3 dark:bg-stone-800">
    <div className="flex items-end gap-1 px-3 text-xs">
      {[
        { label: "Mizen", picture: "/favicon-32x32.png" },
        { label: title, picture: src(icon) },
      ].map(({ label, picture }, index) => (
        <div
          key={label}
          className={cn(
            "flex h-9 w-52 min-w-0 items-center gap-2 rounded-t-lg px-3",
            index ? "bg-white dark:bg-stone-950" : "text-stone-500 dark:text-stone-400"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={picture} alt="" width={16} height={16} className="size-4 shrink-0" />
          <span className="truncate">{label}</span>
        </div>
      ))}
    </div>
    <div className="h-full bg-white px-4 py-3 dark:bg-stone-950">
      <div className="flex h-8 items-center gap-2 rounded-full bg-stone-100 px-4 text-xs text-stone-500 dark:bg-stone-900">
        <Art icon={icon} size={16} />
        mizen
      </div>
    </div>
  </div>
);

const OUTLINE = 0.07;
function Sticker({ icon, turn }: { icon: string; turn: number }) {
  const key = stickerArtKey(src(icon), OUTLINE);
  const art = useSyncExternalStore(subscribeStickerArt, () => peekStickerArt(key));
  useEffect(() => requestStickerArt(src(icon), OUTLINE), [icon]);
  return (
    <div className="flex aspect-square items-center justify-center">
      {art && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={art}
          alt=""
          className="size-[82%] object-contain"
          style={{ rotate: `${turn}deg`, filter: "drop-shadow(0 3px 6px rgb(12 74 120 / 0.25))" }}
        />
      )}
    </div>
  );
}
const TURNS = [-10, 6, -4, 12, 8, -7, 10, -12];
const Stickers = ({ icons }: { icons: string[] }) => (
  <div className="flex min-h-screen items-center justify-center bg-[#cfe8ff] p-6 dark:bg-[#17304a]">
    <div className="grid w-full max-w-xl grid-cols-2 gap-2 min-[500px]:grid-cols-4">
      {icons.map((icon, index) => (
        <Sticker key={index} icon={icon} turn={TURNS[index % TURNS.length]} />
      ))}
    </div>
  </div>
);

/* ------------------------------------------------------------ the list */

export const GROUPS = [
  { id: "icons", label: "Icons" },
  { id: "recipes", label: "Recipes" },
  { id: "branding", label: "Branding" },
] as const;

export type Scene = {
  id: string;
  name: string;
  group: (typeof GROUPS)[number]["id"];
  /** Changes with the chosen recipe. */
  recipe?: true;
  /** The icons it starts with, where they can be swapped. */
  icons?: string[];
  /** Has directions, which can have the icons in the text. */
  directions?: true;
  /** An idea, rather than something the app has now. */
  idea?: true;
  /** A size of its own, for things that are not a page. */
  size?: [width: number, height: number];
  render: (with_: { sample: Sample; icons: string[]; inline: boolean }) => ReactNode;
};

export const SCENES: Scene[] = [
  {
    id: "ingredients",
    name: "Ingredient list",
    group: "icons",
    recipe: true,
    idea: true,
    render: ({ sample }) => <IngredientIcons recipe={sample.recipe} />,
  },
  {
    id: "tiles",
    name: "Ingredient tiles",
    group: "icons",
    recipe: true,
    idea: true,
    render: ({ sample }) => <IngredientTiles recipe={sample.recipe} />,
  },
  {
    id: "sizes",
    name: "Every size",
    group: "icons",
    icons: ["tomato"],
    size: [720, 540],
    render: ({ icons }) => <Sizes icon={icons[0]} />,
  },
  {
    id: "colors",
    name: "On every color",
    group: "icons",
    icons: ["avocado"],
    size: [720, 540],
    render: ({ icons }) => <OnColor icon={icons[0]} />,
  },
  {
    id: "recipe",
    name: "Recipe",
    group: "recipes",
    recipe: true,
    idea: true,
    directions: true,
    render: ({ sample, inline }) => <RecipeScreen recipe={sample.recipe} inline={inline} />,
  },
  {
    id: "saved",
    name: "Saved recipes",
    group: "recipes",
    recipe: true,
    idea: true,
    // The chosen recipe comes first.
    render: ({ sample }) => (
      <RecipeRows samples={[sample, ...SAMPLES.filter(({ id }) => id !== sample.id)]} />
    ),
  },
  {
    id: "share",
    name: "Share image",
    group: "recipes",
    recipe: true,
    idea: true,
    size: [1200, 630],
    render: ({ sample }) => <ShareImage sample={sample} />,
  },
  {
    id: "homepage",
    name: "Homepage",
    group: "branding",
    icons: ["recipe-book", "pot"],
    render: ({ icons }) => <Homepage icons={icons} />,
  },
  {
    id: "loading",
    name: "Loading screen",
    group: "branding",
    icons: ["tomato", "tomato-wedge", "cherry-tomato", "frying-pan"],
    render: ({ icons }) => <Loading icons={icons} />,
  },
  {
    id: "empty",
    name: "No recipes yet",
    group: "branding",
    icons: ["recipe-book"],
    render: ({ icons }) => <Empty variant="recipes" icon={icons[0]} />,
  },
  {
    id: "no-results",
    name: "No search results",
    group: "branding",
    icons: ["pot"],
    render: ({ icons }) => <Empty variant="search" icon={icons[0]} />,
  },
  {
    id: "not-found",
    name: "Page not found",
    group: "branding",
    icons: ["plate"],
    render: ({ icons }) => <Empty variant="notFound" icon={icons[0]} />,
  },
  {
    id: "app-icon",
    name: "App icon",
    group: "branding",
    icons: ["fish"],
    idea: true,
    render: ({ icons }) => <AppIcon icon={icons[0]} />,
  },
  {
    id: "browser-tab",
    name: "Browser tab",
    group: "branding",
    recipe: true,
    idea: true,
    size: [560, 420],
    render: ({ sample }) => <BrowserTab icon={sample.icon} title={sample.recipe.title} />,
  },
  {
    id: "stickers",
    name: "Stickers",
    group: "branding",
    icons: [
      "recipe-book",
      "whisk",
      "knife",
      "whole-egg",
      "pot",
      "tomato",
      "rolling-pin",
      "saucepan",
    ],
    render: ({ icons }) => <Stickers icons={icons} />,
  },
];
