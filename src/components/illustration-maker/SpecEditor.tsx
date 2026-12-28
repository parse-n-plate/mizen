"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  specChoices,
  specDials,
  specHandles,
  specSvg,
  toLabel,
  type Part,
  type Point,
  type Spec,
  type SpecKind,
} from "@/lib/illustration-maker";
import { Section, Swatches, Tile, Tiles } from "./Picker";
import { OnStage } from "./Stage";
import { StageHandle } from "./StageHandle";
import { TuneSlider, TuneSwitch } from "./Tune";

const tenths = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number) => Math.min(126, Math.max(2, value));

/**
 * Edits a tool, a drawing, or an ingredient whose outline can also be dragged.
 * Remount it with a new key to open another one.
 */
export function SpecEditor({
  kind,
  spec,
  base,
  part,
  tuning,
  onChange,
}: {
  kind: SpecKind;
  spec: Spec;
  /** The approved illustration it started as. */
  base: Spec;
  part: Part;
  /** Shows exact measurements instead of the pictures. */
  tuning: boolean;
  onChange: (change: (spec: Spec) => Spec) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const points = useMemo(() => specHandles(kind, spec), [kind, spec]);
  const dials = specDials(kind, spec);
  const turn = (key: string, value: string | number | boolean) =>
    onChange((current) => ({ ...current, [key]: value }));
  const shown = useDeferredValue(spec);
  const values = Object.fromEntries(dials.map((dial) => [dial.key, dial.value]));
  const reshaped = spec.nudges?.some(([x, y]) => x || y);

  /** Moves a point by storing how far it sits from where the dials put it. */
  const nudge = (index: number, target: Point | null) =>
    onChange((current) => {
      const nudges = points.map((_, i): Point => current.nudges?.[i] ?? [0, 0]);
      if (target) {
        const [x, y] = specHandles(kind, current)[index];
        const [dx, dy] = nudges[index];
        nudges[index] = [tenths(dx + clamp(target[0]) - x), tenths(dy + clamp(target[1]) - y)];
      } else {
        nudges[index] = [0, 0];
      }
      return { ...current, nudges };
    });

  const stage = (
    <OnStage onDeselect={() => setSelected(null)}>
      {part === "shape" &&
        points.map(([x, y], index) => (
          <StageHandle
            key={index}
            solid
            label={`Outline point ${index + 1}`}
            x={x}
            y={y}
            size={9}
            selected={selected === index}
            onSelect={() => setSelected(index)}
            onMove={(nextX, nextY) => nudge(index, [nextX, nextY])}
            onRemove={() => nudge(index, null)}
          />
        ))}
    </OnStage>
  );

  if (tuning) {
    // Colors and kinds are already offered in full as pictures.
    const measured = dials.filter((dial) => !("options" in dial));
    const groups = [...new Set(measured.map(({ group }) => group))];
    return (
      <>
        {stage}
        {groups.map((group) => (
          <Section key={group} title={toLabel(group)}>
            {measured
              .filter((dial) => dial.group === group)
              .map((dial) =>
                "range" in dial ? (
                  <TuneSlider
                    key={dial.key}
                    label={toLabel(dial.label)}
                    value={dial.value}
                    range={dial.range}
                    unit={dial.key === "lean" ? "°" : ""}
                    onChange={(value) => turn(dial.key, value)}
                  />
                ) : (
                  typeof dial.value === "boolean" && (
                    <TuneSwitch
                      key={dial.key}
                      label={toLabel(dial.label)}
                      value={dial.value}
                      onChange={(value) => turn(dial.key, value)}
                    />
                  )
                )
              )}
          </Section>
        ))}
      </>
    );
  }

  return (
    <>
      {stage}
      {part === "color" &&
        dials.map(
          (dial) =>
            dial.group === "color" &&
            "options" in dial && (
              <Section key={dial.key} title={toLabel(dial.label)}>
                <Swatches value={dial.value} onPick={(tone) => turn(dial.key, tone)} />
              </Section>
            )
        )}

      {part === "shape" && (
        <>
          {points.length > 0 && (
            <div className="mb-5 flex min-h-8 items-center justify-between gap-3">
              <p className="text-sm text-stone-600 dark:text-stone-300">
                Drag the points on the drawing to reshape it.
              </p>
              {reshaped && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onChange((current) => ({ ...current, nudges: undefined }))}
                >
                  Reset outline
                </Button>
              )}
            </div>
          )}
          {specChoices(kind, spec, base).map(({ key, label, options }) => (
            <Section key={key} title={label}>
              <Tiles>
                {options.map((option) => (
                  <Tile
                    key={option.label}
                    label={option.label}
                    svg={specSvg(kind, `tile-${key}-${option.label.replace(/ /g, "")}`, {
                      ...shown,
                      [key]: option.value,
                    })}
                    selected={values[key] === option.value}
                    onPick={() => turn(key, option.value)}
                  />
                ))}
              </Tiles>
            </Section>
          ))}
        </>
      )}
    </>
  );
}
