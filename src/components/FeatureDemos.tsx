"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import AddCircle from "@solar-icons/react/csr/ui/AddCircle";
import Copy from "@solar-icons/react/csr/ui/Copy";
import Heart from "@solar-icons/react/csr/like/Heart";
import Magnifer from "@solar-icons/react/csr/search/Magnifer";
import MinusCircle from "@solar-icons/react/csr/ui/MinusCircle";
import { IngredientCheckbox } from "@/components/ui/ingredient-checkbox";
import type { ProductFeature } from "@/lib/product-copy";
import { recipeToCopyMarkdown } from "@/lib/recipe-copy";
import {
  convertIngredientGroups,
  convertInstructionTemperatures,
  convertInstructionUnits,
} from "@/lib/recipe-preferences";
import type { Ingredient, IngredientGroup, InstructionStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { scaleIngredients } from "@/utils/ingredientScaler";

const TITLE = "Tomato Garlic Spaghetti";
const SERVINGS = 4;
const INGREDIENTS: IngredientGroup[] = [
  {
    groupName: "Main",
    ingredients: [
      { amount: "12", units: "oz", ingredient: "spaghetti" },
      { amount: "2", units: "cups", ingredient: "cherry tomatoes" },
      { amount: "4", units: "cloves", ingredient: "garlic" },
      { amount: "1/4", units: "cup", ingredient: "olive oil" },
    ],
  },
];
const STEPS: InstructionStep[] = [
  {
    title: "Roast",
    detail: "Roast the tomatoes and garlic in the oil at 400\u00b0F for 20 minutes.",
  },
  { title: "Toss", detail: "Boil the spaghetti, then toss it with the tomatoes." },
];

const MUTED = "text-stone-500 dark:text-stone-400";
const STRONG = "text-stone-950 dark:text-stone-50";
const QUIET_BUTTON =
  "inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-stone-100 px-3 text-sm font-medium text-stone-800 transition-none hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700";

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "w-full max-w-[380px] rounded-xl bg-white p-4 text-left font-sans text-[15px] leading-6 shadow-[0_0_0_1px_rgba(28,25,23,0.07),0_8px_24px_-12px_rgba(28,25,23,0.18)] dark:bg-stone-900 dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09)]",
        className
      )}
    >
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-8 flex-1 rounded-md px-3 text-sm font-medium transition-none",
            value === option.value
              ? "bg-white text-stone-950 shadow-xs dark:bg-stone-600 dark:text-stone-50"
              : "text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function IngredientRow({ item }: { item: Ingredient }) {
  return (
    <li className="flex gap-2 py-1">
      <span className={cn("min-w-20 font-medium tabular-nums", STRONG)}>
        {[item.amount, item.units].filter(Boolean).join(" ")}
      </span>
      <span className={MUTED}>{item.ingredient}</span>
    </li>
  );
}

const SOURCES = [
  { value: "link", label: "Link" },
  { value: "text", label: "Text" },
  { value: "photo", label: "Photo" },
] as const;

function ImportDemo() {
  const [source, setSource] = useState<(typeof SOURCES)[number]["value"]>("link");
  const [ready, setReady] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(() => setReady(true), reduceMotion ? 0 : 1100);
    return () => window.clearTimeout(timer);
  }, [ready, reduceMotion, source]);

  return (
    <Card>
      <Segmented
        label="Where the recipe comes from"
        options={SOURCES}
        value={source}
        onChange={(next) => {
          setSource(next);
          setReady(false);
        }}
      />
      <div
        className={cn(
          "mt-3 flex h-16 items-center overflow-hidden rounded-lg border border-stone-200 px-3 text-sm leading-5 dark:border-stone-700",
          MUTED
        )}
      >
        {source === "link" && <span className="truncate">example.com/tomato-garlic-spaghetti</span>}
        {source === "text" && (
          <span className="line-clamp-2">
            hey! here&rsquo;s that pasta: 12 oz spaghetti, 2 cups cherry tomatoes, 4 cloves
            garlic&hellip;
          </span>
        )}
        {source === "photo" && (
          <span className="mx-auto mt-5 w-40 -rotate-2 bg-[#fbf6ea] px-3 pb-4 pt-2 font-serif text-[11px] leading-4 text-[#44403c] shadow-md">
            <span className="block font-semibold">{TITLE}</span>
            12 oz spaghetti
            <br />2 cups cherry tomatoes
          </span>
        )}
      </div>
      <div className="mt-4 h-[104px]" aria-live="polite">
        {ready ? (
          <>
            <p className={cn("font-serif text-lg font-semibold", STRONG)}>{TITLE}</p>
            <p className={cn("text-sm", MUTED)}>Serves {SERVINGS} &middot; 30 min</p>
            <p className={cn("mt-2 text-sm", MUTED)}>4 ingredients, 2 steps</p>
          </>
        ) : (
          <>
            <p className={cn("text-sm", MUTED)}>Reading the recipe&hellip;</p>
            <div aria-hidden className="mt-3 space-y-2.5 motion-safe:animate-pulse">
              <div className="h-3.5 w-3/4 rounded bg-stone-200 dark:bg-stone-700" />
              <div className="h-3 w-1/2 rounded bg-stone-100 dark:bg-stone-800" />
            </div>
          </>
        )}
      </div>
    </Card>
  );
}

function ServingsDemo() {
  const [servings, setServings] = useState(SERVINGS);
  const stepper =
    "flex size-10 items-center justify-center rounded-full text-stone-600 transition-none hover:bg-stone-100 disabled:opacity-30 dark:text-stone-300 dark:hover:bg-stone-800";
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className={cn("font-medium", STRONG)}>Servings</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Fewer servings"
            disabled={servings === 1}
            onClick={() => setServings((n) => n - 1)}
            className={stepper}
          >
            <MinusCircle size={24} aria-hidden />
          </button>
          <span
            aria-live="polite"
            className={cn("w-7 text-center text-lg font-medium tabular-nums", STRONG)}
          >
            {servings}
          </span>
          <button
            type="button"
            aria-label="More servings"
            disabled={servings === 12}
            onClick={() => setServings((n) => n + 1)}
            className={stepper}
          >
            <AddCircle size={24} aria-hidden />
          </button>
        </div>
      </div>
      <ul className="mt-2 border-t border-stone-100 pt-2 dark:border-stone-800">
        {scaleIngredients(INGREDIENTS, SERVINGS, servings)[0].ingredients.map((item) => (
          <IngredientRow key={item.ingredient} item={item} />
        ))}
      </ul>
    </Card>
  );
}

const UNIT_OPTIONS = [
  { value: "imperial", label: "Imperial" },
  { value: "metric", label: "Metric" },
] as const;

function UnitsDemo() {
  const [units, setUnits] = useState<"imperial" | "metric">("metric");
  const [step] = convertInstructionTemperatures(
    convertInstructionUnits(STEPS, units),
    units === "metric" ? "c" : "f"
  );
  return (
    <Card>
      <Segmented label="Units" options={UNIT_OPTIONS} value={units} onChange={setUnits} />
      <ul className="mt-3">
        {convertIngredientGroups(INGREDIENTS, units)[0].ingredients.map((item) => (
          <IngredientRow key={item.ingredient} item={item} />
        ))}
      </ul>
      <p className={cn("mt-2 border-t border-stone-100 pt-3 text-sm dark:border-stone-800", MUTED)}>
        {step.detail}
      </p>
    </Card>
  );
}

function Checklist({
  heading,
  items,
  initial,
}: {
  heading: string;
  items: { label: string; note?: string }[];
  initial: number[];
}) {
  const [done, setDone] = useState(() => new Set(initial));
  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <span className={cn("font-medium", STRONG)}>{heading}</span>
        <span aria-live="polite" className={cn("text-sm tabular-nums", MUTED)}>
          {done.size} of {items.length}
        </span>
      </div>
      <ul className="mt-2">
        {items.map((item, index) => (
          <li key={item.label}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5">
              <IngredientCheckbox
                checked={done.has(index)}
                onChange={() =>
                  setDone((previous) => {
                    const next = new Set(previous);
                    if (!next.delete(index)) next.add(index);
                    return next;
                  })
                }
              />
              <span className={done.has(index) ? cn("line-through", MUTED) : STRONG}>
                {item.label}
                {item.note && <span className={cn("block text-sm", MUTED)}>{item.note}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function FreeDemo() {
  const [added, setAdded] = useState(false);
  const recipes = [
    ...(added ? ["Tomato Garlic Spaghetti"] : []),
    "Banana Bread Cookies",
    "Smoky Chickpea Stew",
  ];
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className={cn("font-medium", STRONG)}>Your recipes</span>
        <button type="button" onClick={() => setAdded((value) => !value)} className={QUIET_BUTTON}>
          {added ? "Remove it" : "Add a recipe"}
        </button>
      </div>
      <ul aria-live="polite" className="mt-3 h-[132px]">
        {recipes.map((recipe) => (
          <li
            key={recipe}
            className={cn("border-t border-stone-100 py-2.5 dark:border-stone-800", STRONG)}
          >
            {recipe}
          </li>
        ))}
      </ul>
      <p className={cn("mt-1 text-sm", MUTED)}>Saved in this browser. No account.</p>
    </Card>
  );
}

const TAKE_OPTIONS = [
  { value: "text", label: "Plain text" },
  { value: "paper", label: "Paper" },
] as const;

function CopyPrintDemo() {
  const [format, setFormat] = useState<"text" | "paper">("text");
  const [copied, setCopied] = useState(false);
  const text = recipeToCopyMarkdown({
    recipe: { title: TITLE, servings: SERVINGS },
    ingredients: INGREDIENTS,
    instructions: STEPS,
  });

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <Card>
      <Segmented label="Format" options={TAKE_OPTIONS} value={format} onChange={setFormat} />
      {format === "text" ? (
        <div className="relative mt-3 h-[196px] overflow-hidden rounded-lg bg-stone-50 p-3 dark:bg-stone-950">
          <pre className={cn("whitespace-pre-wrap font-mono text-[12px] leading-5", MUTED)}>
            {text}
          </pre>
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard
                ?.writeText(text)
                .then(() => setCopied(true))
                .catch(() => setCopied(false));
            }}
            className={cn(QUIET_BUTTON, "absolute bottom-2 right-2")}
          >
            <Copy size={16} aria-hidden />
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      ) : (
        <div className="mt-3 h-[196px] overflow-hidden rounded-lg bg-stone-100 px-8 pt-5 dark:bg-stone-950">
          <div className="h-full bg-[#ffffff] px-5 pt-4 text-[11px] leading-[18px] text-[#57534e] shadow-md">
            <p className="font-serif text-[15px] font-semibold text-[#1c1917]">{TITLE}</p>
            <p>Serves {SERVINGS}</p>
            <ul className="mt-2">
              {INGREDIENTS[0].ingredients.map((item) => (
                <li key={item.ingredient}>
                  {item.amount} {item.units} {item.ingredient}
                </li>
              ))}
            </ul>
            <p className="mt-2">1. {STEPS[0].detail}</p>
          </div>
        </div>
      )}
    </Card>
  );
}

const LIBRARY = [
  "Banana Bread Cookies",
  "Smoky Chickpea Stew",
  "Tomato Garlic Spaghetti",
  "Miso Glazed Salmon",
];

function FavoritesDemo() {
  const [query, setQuery] = useState("");
  const [hearts, setHearts] = useState(() => new Set(["Smoky Chickpea Stew"]));
  const matches = LIBRARY.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Card>
      <label className="flex min-h-10 items-center gap-2 rounded-lg bg-stone-100 px-3 dark:bg-stone-800">
        <Magnifer size={18} aria-hidden className={MUTED} />
        <span className="sr-only">Search the example recipes</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search recipes"
          className={cn(
            "w-full min-w-0 bg-transparent text-base outline-none placeholder:text-stone-500 dark:placeholder:text-stone-400",
            STRONG
          )}
        />
      </label>
      <ul className="mt-2 h-[176px]">
        {matches.map((name) => (
          <li key={name} className="flex h-11 items-center justify-between">
            <span className={STRONG}>{name}</span>
            <button
              type="button"
              aria-label={`Favorite ${name}`}
              aria-pressed={hearts.has(name)}
              onClick={() =>
                setHearts((previous) => {
                  const next = new Set(previous);
                  if (!next.delete(name)) next.add(name);
                  return next;
                })
              }
              className="-mr-2 flex size-11 items-center justify-center text-stone-400 transition-none hover:text-stone-700 aria-pressed:text-red-500 dark:hover:text-stone-200"
            >
              <Heart size={20} weight={hearts.has(name) ? "Bold" : "Linear"} aria-hidden />
            </button>
          </li>
        ))}
        {matches.length === 0 && <li className={cn("py-2.5", MUTED)}>No recipes match.</li>}
      </ul>
    </Card>
  );
}

function EditDemo() {
  const [text, setText] = useState(
    "12 oz spaghetti\n2 cups cherry tomatoes\n6 cloves garlic, we like extra"
  );
  return (
    <Card>
      <label>
        <span className={cn("text-sm", MUTED)}>Edit the ingredients</span>
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          spellCheck={false}
          className={cn(
            "mt-1.5 block w-full resize-none rounded-lg border border-stone-200 bg-transparent p-3 font-mono text-base leading-6 outline-none focus:border-stone-400 md:text-[14px] dark:border-stone-700 dark:focus:border-stone-500",
            STRONG
          )}
        />
      </label>
      <ul className="mt-3 h-24 list-disc overflow-hidden pl-5">
        {text
          .split("\n")
          .filter((line) => line.trim())
          .map((line, index) => (
            <li key={index} className={STRONG}>
              {line}
            </li>
          ))}
      </ul>
    </Card>
  );
}

const DEMOS: Record<ProductFeature["id"], () => ReactNode> = {
  import: () => <ImportDemo />,
  servings: () => <ServingsDemo />,
  units: () => <UnitsDemo />,
  "check-off": () => (
    <Checklist
      heading="Ingredients"
      items={INGREDIENTS[0].ingredients.map((item) => ({
        label: `${item.amount} ${item.units} ${item.ingredient}`,
      }))}
      initial={[0, 2]}
    />
  ),
  "prep-notes": () => (
    <Checklist
      heading="Before cooking"
      items={[
        { label: "Heat the oven to 400\u00b0F", note: "15 min ahead" },
        { label: "Halve the cherry tomatoes" },
        { label: "Peel the garlic" },
      ]}
      initial={[]}
    />
  ),
  free: () => <FreeDemo />,
  "copy-print": () => <CopyPrintDemo />,
  favorites: () => <FavoritesDemo />,
  edit: () => <EditDemo />,
};

/** A small working example of one feature, running on made-up recipe data. */
export function FeatureDemo({ id }: { id: ProductFeature["id"] }) {
  return DEMOS[id]();
}
