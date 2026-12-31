import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A few choices side by side, with one of them on. */
export function Segments<Value extends string | null>({
  label,
  value,
  options,
  onPick,
  className,
}: {
  /** Read aloud. */
  label: string;
  value: Value;
  options: { value: Value; label: ReactNode }[];
  onPick: (value: Value) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex w-fit rounded-lg bg-stone-100 p-0.5 dark:bg-stone-800", className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onPick(option.value)}
          className={cn(
            "h-8 flex-1 whitespace-nowrap rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]",
            value === option.value
              ? "bg-white text-stone-900 shadow-sm dark:bg-stone-950 dark:text-stone-100"
              : "text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
