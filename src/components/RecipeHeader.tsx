"use client";

import { useRef, useState } from "react";
import type { ParsedRecipe } from "@/lib/types";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import { ServingsIcon } from "@/components/ServingsIcon";
import SidebarMinimalistic from "@solar-icons/react/csr/it/SidebarMinimalistic";
import { ServingsAdjuster } from "@/components/ServingsAdjuster";
import { useSidebar } from "@/components/AppShell";
import { RecipeSwitcher } from "@/components/RecipeSwitcher";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn, formatTime } from "@/lib/utils";

interface RecipeHeaderProps {
  recipe: ParsedRecipe;
  servings?: number;
  originalServings?: number;
  onServingsChange?: (n: number) => void;
  isServingsOpen?: boolean;
  onServingsOpenChange?: (open: boolean) => void;
  showSwitcher?: boolean;
  /** Show author, source, and servings as pills (used by the homepage example card). */
  pillMeta?: boolean;
}

export { formatTime } from "@/lib/utils";

/** A malformed source URL should not take the whole header down. */
function sourceHostname(sourceUrl: string): string {
  try {
    return new URL(sourceUrl).hostname.replace("www.", "");
  } catch {
    return sourceUrl;
  }
}

export function RecipeHeader({
  recipe,
  servings,
  originalServings,
  onServingsChange,
  isServingsOpen,
  onServingsOpenChange,
  showSwitcher = false,
  pillMeta = false,
}: RecipeHeaderProps) {
  const [isSliderOpenLocal, setIsSliderOpenLocal] = useState(false);
  const metadataRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const { collapsed: sidebarCollapsed, setCollapsed: setSidebarCollapsed } = useSidebar();
  const showPrepAndCook = !!recipe.prepTimeMinutes || !!recipe.cookTimeMinutes;
  const isSliderOpen = isServingsOpen ?? isSliderOpenLocal;
  const desktopServingsOpen = isSliderOpen && isDesktop;

  const setIsSliderOpen = (open: boolean) => {
    if (onServingsOpenChange) {
      onServingsOpenChange(open);
      return;
    }
    setIsSliderOpenLocal(open);
  };

  const canAdjustServings = !!(originalServings && originalServings > 0 && onServingsChange);
  const displayServings = servings ?? originalServings ?? recipe.servings;
  const isAdjusted = !!(servings && originalServings && servings !== originalServings);

  // Non-servings metadata items
  const meta: { label: string; value: string }[] = [];
  if (recipe.totalTimeMinutes && recipe.totalTimeMinutes > 0 && !showPrepAndCook)
    meta.push({ label: "Total", value: formatTime(recipe.totalTimeMinutes) });

  const hasServings = !!(recipe.servings && recipe.servings > 0);

  // Pill mode wraps each metadata item in a soft rounded chip.
  const pill = pillMeta
    ? "inline-flex items-center rounded-full bg-stone-100 px-3 py-1 text-sm dark:bg-stone-800"
    : "";

  return (
    <div className="flex min-w-0 flex-col gap-1 md:gap-1.5">
      <div className="flex min-w-0 items-start">
        {/* Inline expand-sidebar button — sits to the left of the recipe title when sidebar is collapsed */}
        <div
          className={`hidden md:block shrink-0 overflow-hidden transition-[width] ease-[cubic-bezier(0.165,0.84,0.44,1)] motion-reduce:transition-none ${
            sidebarCollapsed ? "w-9 duration-[220ms]" : "w-0 duration-[180ms]"
          }`}
        >
          <button
            onClick={() => setSidebarCollapsed(false)}
            className={`flex h-7 w-7 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 hover:text-stone-600 dark:hover:text-stone-300 transition-[opacity] ease-out motion-reduce:transition-none mt-1.5 ${
              sidebarCollapsed
                ? "opacity-100 duration-150 delay-100"
                : "opacity-0 pointer-events-none duration-75"
            }`}
            aria-label="Expand sidebar"
            aria-expanded={!sidebarCollapsed}
            aria-controls="primary-sidebar"
            tabIndex={sidebarCollapsed ? 0 : -1}
          >
            <SidebarMinimalistic size={14} />
          </button>
        </div>
        <div className="min-w-0 flex-1">
          {showSwitcher ? (
            <RecipeSwitcher title={recipe.title} variant="h1" />
          ) : (
            <h1 className="break-words font-serif text-3xl font-bold leading-tight tracking-tight text-pretty md:text-4xl">
              {recipe.title}
            </h1>
          )}
        </div>
      </div>

      {recipe.summary && (
        <p className="max-w-2xl break-words font-sans text-base leading-relaxed text-stone-500 dark:text-stone-400 md:text-lg">
          {recipe.summary}
        </p>
      )}

      {/* Inline metadata row */}
      <div
        ref={metadataRef}
        className={cn(
          "flex min-w-0 flex-wrap items-center font-sans text-sm text-stone-500 dark:text-stone-400",
          pillMeta ? "mt-1 gap-2" : "gap-x-2 gap-y-1 md:gap-3"
        )}
      >
        {recipe.author && (
          <span className={pillMeta ? cn(pill, "text-stone-600 dark:text-stone-300") : "text-base"}>
            {recipe.author}
          </span>
        )}

        {recipe.sourceUrl && (
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "max-w-full truncate text-stone-400 transition-none hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300",
              pillMeta
                ? cn(pill, "hover:bg-stone-200 dark:hover:bg-stone-700")
                : "text-[16px] hover:underline"
            )}
          >
            {sourceHostname(recipe.sourceUrl)}
          </a>
        )}

        {meta.map((m) => (
          <span key={m.label} className={cn("flex items-center gap-1.5", pill)}>
            <span>
              <span className="text-stone-400 dark:text-stone-500">{m.label}</span>{" "}
              <span className="font-medium text-stone-600 dark:text-stone-300">{m.value}</span>
            </span>
          </span>
        ))}

        {/* Servings: interactive button if adjustable, static text otherwise */}
        {hasServings &&
          (canAdjustServings ? (
            <>
              <Popover open={desktopServingsOpen} onOpenChange={setIsSliderOpen} modal={false}>
                <PopoverTrigger
                  type="button"
                  className={cn(
                    "items-center gap-1 transition-none cursor-pointer",
                    pillMeta
                      ? cn(
                          pill,
                          isAdjusted
                            ? "bg-[var(--color-blue)]/8 hover:bg-[var(--color-blue)]/12"
                            : "hover:bg-stone-200 dark:hover:bg-stone-700"
                        )
                      : cn(
                          "px-1.5 py-0.5 -mx-1.5 -my-0.5 rounded-md",
                          isAdjusted
                            ? "hover:bg-[var(--color-blue)]/8"
                            : "hover:bg-stone-100 dark:hover:bg-stone-800"
                        ),
                    // Last, so the pill's inline-flex can't override hidden on phones.
                    "hidden md:inline-flex"
                  )}
                  aria-label="Adjust servings"
                >
                  <span
                    className={`flex items-center justify-center w-3.5 h-3.5 ${isAdjusted ? "text-[var(--color-blue)]" : "text-stone-400 dark:text-stone-500"}`}
                  >
                    <ServingsIcon className="w-3.5 h-3.5" />
                  </span>
                  <span
                    className={
                      isAdjusted ? "text-[var(--color-blue)]" : "text-stone-400 dark:text-stone-500"
                    }
                  >
                    Serves
                  </span>{" "}
                  <span
                    className={`font-medium tabular-nums ${isAdjusted ? "text-[var(--color-blue)]" : "text-stone-600 dark:text-stone-300"}`}
                  >
                    {displayServings}
                  </span>
                  <AltArrowDown
                    className={`w-3 h-3 transition-transform duration-200 ${isAdjusted ? "text-[var(--color-blue)]" : "text-stone-400 dark:text-stone-500"} ${desktopServingsOpen ? "rotate-180" : ""}`}
                  />
                </PopoverTrigger>
                <PopoverContent
                  anchor={metadataRef}
                  align="start"
                  side="bottom"
                  sideOffset={8}
                  className="w-[min(28rem,var(--anchor-width))] border-0 bg-transparent p-0 shadow-none"
                >
                  <ServingsAdjuster
                    servings={servings!}
                    originalServings={originalServings!}
                    onServingsChange={onServingsChange!}
                    isOpen
                    embedded
                  />
                </PopoverContent>
              </Popover>

              <span className={cn("items-center gap-1", pill, "flex md:hidden")}>
                <span
                  className={`flex items-center justify-center w-3.5 h-3.5 ${isAdjusted ? "text-[var(--color-blue)]" : "text-stone-400 dark:text-stone-500"}`}
                >
                  <ServingsIcon className="w-3.5 h-3.5" />
                </span>
                <span>
                  <span
                    className={
                      isAdjusted ? "text-[var(--color-blue)]" : "text-stone-400 dark:text-stone-500"
                    }
                  >
                    Serves
                  </span>{" "}
                  <span
                    className={`font-medium tabular-nums ${isAdjusted ? "text-[var(--color-blue)]" : "text-stone-600 dark:text-stone-300"}`}
                  >
                    {displayServings}
                  </span>
                </span>
              </span>
            </>
          ) : (
            <span className={cn("flex items-center gap-1.5", pill)}>
              <span>
                <span className="text-stone-400 dark:text-stone-500">Serves</span>{" "}
                <span className="font-medium tabular-nums text-stone-600 dark:text-stone-300">
                  {displayServings}
                </span>
              </span>
            </span>
          ))}
      </div>
    </div>
  );
}
