import type { ReactNode } from "react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

/** Exact measurements, under the pictures they refine. */
export const Sliders = ({ children }: { children: ReactNode }) => (
  <div className="mt-4 empty:hidden">{children}</div>
);

type Range = readonly [min: number, max: number, step: number];

/** Fractions read better as whole numbers. */
const show = (value: number, step: number, unit: string) =>
  `${step < 0.5 ? Math.round(value * 100) : value}${unit}`;

/** One measurement, with its value beside its name. */
export function TuneSlider({
  label,
  value,
  range: [min, max, step],
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  range: Range;
  /** Such as a degree sign. */
  unit?: string;
  onChange: (value: number) => void;
}) {
  const text = show(value, step, unit);
  return (
    <div className="mb-2 last:mb-0">
      <div aria-hidden className="flex items-baseline justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-stone-500 dark:text-stone-400">{text}</span>
      </div>
      <Slider
        aria-label={label}
        aria-valuetext={text}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next]) => onChange(next)}
      />
    </div>
  );
}

export function TuneSwitch({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex min-h-9 items-center justify-between text-sm">
      {label}
      <Switch checked={value} onCheckedChange={onChange} />
    </label>
  );
}
