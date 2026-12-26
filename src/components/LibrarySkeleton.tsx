import { cn } from "@/lib/utils";

const TITLE_WIDTHS = ["w-[58%]", "w-[42%]", "w-[66%]", "w-[36%]", "w-[52%]", "w-[46%]"];

/**
 * Placeholder for the saved-recipe list. Each piece matches the box of the real
 * group label and rows in CookbookList, so nothing moves when recipes arrive.
 */
export function LibrarySkeleton({ className }: { className?: string }) {
  return (
    <div role="status" className={cn("flex flex-col", className)}>
      <span className="sr-only">Loading recipes</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        {/* Group label: one 16px line plus 8px below */}
        <div className="mb-2 flex h-4 items-center">
          <div className="h-2.5 w-16 rounded-sm bg-stone-200 dark:bg-stone-800" />
        </div>
        {TITLE_WIDTHS.map((width, index) => (
          <div key={index} className="-mx-3 flex items-center px-3 py-3.5">
            {/* 36px inner height, set by the heart button in a real row */}
            <div className="flex h-9 min-w-0 flex-1 items-center gap-3">
              <div className="h-4 w-4 shrink-0 rounded-sm bg-stone-200 dark:bg-stone-800" />
              <div className={cn("h-4 rounded-sm bg-stone-200 dark:bg-stone-800", width)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
