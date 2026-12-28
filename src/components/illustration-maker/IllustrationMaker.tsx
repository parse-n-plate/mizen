"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { DishEditor } from "./DishEditor";
import { SpecEditor } from "./SpecEditor";

const MODES = [
  { id: "dish", label: "Dish" },
  { id: "tool", label: "Tool" },
  { id: "ingredient", label: "Ingredient" },
  { id: "drawing", label: "Drawings" },
] as const;
type Mode = (typeof MODES)[number]["id"];

const modeFromUrl = (): Mode =>
  MODES.find(({ id }) => id === new URLSearchParams(location.search).get("make"))?.id ?? "dish";

export default function IllustrationMaker() {
  const [mode, setMode] = useState(modeFromUrl);

  const tabs = (
    <div
      role="group"
      aria-label="What to make"
      className="flex rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800"
    >
      {MODES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          onClick={() => {
            setMode(id);
            history.replaceState(null, "", `?make=${id}`);
          }}
          className={cn(
            "h-8 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
            mode === id
              ? "bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-stone-100"
              : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return mode === "dish" ? (
    <DishEditor tabs={tabs} />
  ) : (
    <SpecEditor key={mode} kind={mode} tabs={tabs} />
  );
}
