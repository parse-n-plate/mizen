import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const PAGES = [
  { id: "icons", label: "Icons" },
  { id: "review", label: "Review" },
  { id: "scenarios", label: "Scenarios" },
] as const;
export type Page = (typeof PAGES)[number]["id"];

/** The top of every page in the maker: where you are, then what that page can do. */
export function MakerHeader({
  page,
  onPage,
  className,
  children,
}: {
  page: Page;
  onPage: (page: Page) => void;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "flex w-full shrink-0 flex-wrap items-center gap-x-5 gap-y-2 px-2 py-2.5 lg:px-3",
        className
      )}
    >
      <h1 className="sr-only">Illustration maker</h1>
      <nav aria-label="Illustration maker" className="flex gap-1">
        {PAGES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-current={id === page ? "page" : undefined}
            onClick={() => onPage(id)}
            className={cn(
              "h-9 rounded-lg px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
              id === page
                ? "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-100"
                : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
            )}
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="flex min-h-9 flex-wrap items-center gap-x-5 gap-y-2 px-2 text-sm font-medium sm:ml-auto">
        {children}
      </div>
    </header>
  );
}
