import { cn } from "@/lib/utils";
import { ColorTip } from "./ColorTip";

export const BACKDROPS = [
  { name: "White", value: "#ffffff" },
  { name: "Dark", value: "#1c1917" },
  { name: "Sky", value: "#cfe8ff" },
];

/** What the drawing is shown on. */
export function Backdrops({
  value,
  onPick,
  className,
}: {
  value: string;
  onPick: (value: string) => void;
  className: string;
}) {
  return (
    <div role="group" aria-label="Background" className={cn("flex", className)}>
      {BACKDROPS.map((option) => (
        <ColorTip key={option.name} name={option.name}>
          <button
            type="button"
            aria-label={option.name}
            aria-pressed={value === option.value}
            onClick={() => onPick(option.value)}
            className="flex size-9 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue)]"
          >
            <span
              style={{ background: option.value }}
              className={cn(
                "size-4 rounded-full border border-stone-400",
                value === option.value && "outline-2 outline-offset-2 outline-[var(--color-blue)]"
              )}
            />
          </button>
        </ColorTip>
      ))}
    </div>
  );
}
