import type { ReactNode } from "react";
import { TONES, swatch, toLabel } from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";

const choice = (selected: boolean) =>
  cn(
    "rounded-xl border-2 border-b-4 outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-stone-900",
    selected
      ? "border-[var(--color-blue)] bg-[var(--color-blue-light)]"
      : "border-stone-200 bg-white hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800"
  );

export const Drawing = ({ svg, className }: { svg: string; className?: string }) => (
  <div
    aria-hidden
    className={cn("[&>svg]:block [&>svg]:size-full", className)}
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

/** One heading in the picker, with its swatches or tiles. */
export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className="mb-7 last:mb-0">
      <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Swatches({ value, onPick }: { value: string; onPick: (tone: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {TONES.map((tone) => (
        <button
          key={tone}
          type="button"
          title={toLabel(tone)}
          aria-label={toLabel(tone)}
          aria-pressed={tone === value}
          onClick={() => onPick(tone)}
          className={cn("size-11 p-1", choice(tone === value))}
        >
          <span
            className="block size-full rounded-md border border-black/10"
            style={{ background: swatch(tone) }}
          />
        </button>
      ))}
    </div>
  );
}

export const Tiles = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{children}</div>
);

/** A picture of what you get. `selected` is left out for tiles that add something. */
export function Tile({
  label,
  name = label,
  svg,
  selected,
  badge,
  onPick,
}: {
  label: string;
  /** Read aloud instead of the label when it needs more context. */
  name?: string;
  svg: string;
  selected?: boolean;
  badge?: number;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={selected}
      onClick={onPick}
      className={cn("relative flex min-w-0 flex-col items-center p-2", choice(!!selected))}
    >
      <Drawing svg={svg} className="aspect-square w-full max-w-24" />
      <span
        className={cn(
          "mt-1 w-full truncate text-center text-xs font-medium",
          selected ? "text-sky-700 dark:text-sky-300" : "text-stone-600 dark:text-stone-300"
        )}
      >
        {label}
      </span>
      {!!badge && (
        <span
          aria-hidden
          className="absolute right-1.5 top-1.5 min-w-5 rounded-full bg-stone-100 px-1.5 text-center text-xs leading-5 text-stone-600 dark:bg-stone-800 dark:text-stone-300"
        >
          {badge}
        </span>
      )}
    </button>
  );
}
