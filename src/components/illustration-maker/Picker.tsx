import { memo, type CSSProperties, type ReactNode } from "react";
import { TONES, swatch, toLabel } from "@/lib/illustration-maker";
import { cn } from "@/lib/utils";
import { ColorTip } from "./ColorTip";

/** Selected choices get a ring. Everything else stays quiet so the drawing stands out. */
export const choice = (selected: boolean) =>
  cn(
    "outline-none transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-stone-900",
    selected
      ? "bg-sky-50 ring-2 ring-[var(--color-blue)] dark:bg-sky-950"
      : "bg-stone-100/70 hover:bg-stone-100 dark:bg-stone-800/60 dark:hover:bg-stone-800"
  );

export const Drawing = ({
  svg,
  className,
  style,
}: {
  svg: string;
  className?: string;
  style?: CSSProperties;
}) => (
  <div
    aria-hidden
    style={style}
    className={cn("[&>svg]:block [&>svg]:size-full", className)}
    dangerouslySetInnerHTML={{ __html: svg }}
  />
);

/** Your drawing with one change. */
export type Preview = {
  draw: () => string;
  /** What it is drawn from. It is only drawn again when this is a different object. */
  of: object;
};

/** Each preview is its own component, so drawing many of them never holds up a drag. */
const LiveDrawing = memo(
  ({ draw, className }: Preview & { className: string }) => (
    <Drawing svg={draw()} className={className} />
  ),
  (before, after) => before.of === after.of
);
LiveDrawing.displayName = "LiveDrawing";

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
    <section aria-label={title} className="mb-6 last:mb-0">
      <div className="mb-2 flex min-h-6 items-center justify-between gap-3">
        <h2 className="font-sans text-sm font-medium text-stone-600 dark:text-stone-300">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Matches `grid-cols-9`. */
const COLUMNS = 9;

export function Swatches({ value, onPick }: { value: string; onPick: (tone: string) => void }) {
  return (
    <div className="-mx-1 grid grid-cols-9">
      {TONES.map((tone, index) => (
        <ColorTip key={tone} name={toLabel(tone)} side={index < COLUMNS ? "top" : "bottom"}>
          <button
            type="button"
            aria-label={toLabel(tone)}
            aria-pressed={tone === value}
            onClick={() => onPick(tone)}
            className="group flex aspect-square items-center justify-center rounded-full outline-none"
          >
            <span
              className={cn(
                "block size-[74%] rounded-full border border-black/10 transition-[scale] duration-150 ease-out group-hover:scale-110 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-[var(--color-blue)] motion-reduce:transition-none dark:border-white/15",
                tone === value &&
                  "ring-2 ring-[var(--color-blue)] ring-offset-2 ring-offset-white dark:ring-offset-stone-900"
              )}
              style={{ background: swatch(tone) }}
            />
          </button>
        </ColorTip>
      ))}
    </div>
  );
}

export const Tiles = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-3 gap-2 sm:max-lg:grid-cols-5">{children}</div>
);

/** A picture of what you get. `selected` is left out for tiles that add something. */
export function Tile({
  label,
  name = label,
  svg,
  selected,
  onPick,
}: {
  label: string;
  /** Read aloud instead of the label when it needs more context. */
  name?: string;
  svg: string | Preview;
  selected?: boolean;
  onPick: () => void;
}) {
  const art = "aspect-square w-full max-w-24";
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={selected}
      onClick={onPick}
      className={cn("flex min-w-0 flex-col items-center rounded-xl p-2", choice(!!selected))}
    >
      {typeof svg === "string" ? (
        <Drawing svg={svg} className={art} />
      ) : (
        <LiveDrawing {...svg} className={art} />
      )}
      <span
        className={cn(
          "mt-1 w-full truncate text-center text-xs font-medium",
          selected ? "text-sky-700 dark:text-sky-300" : "text-stone-600 dark:text-stone-300"
        )}
      >
        {label}
      </span>
    </button>
  );
}
