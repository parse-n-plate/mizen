"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  specDials,
  specHandles,
  type Point,
  type Spec,
  type SpecKind,
} from "@/lib/illustration-maker";
import { SpecDials } from "./SpecDials";
import { StageHandle } from "./StageHandle";
import type { Stage } from "./Workbench";

const tenths = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number) => Math.min(126, Math.max(2, value));

const HINTS: Record<SpecKind, string> = {
  tool: "Turn the dials to change the handle and the head.",
  ingredient: "Drag the points to reshape the outline. The dials set everything else.",
  drawing: "The outline is fixed. Turn the dials to change everything else.",
};

/**
 * Edits a tool, a drawing, or an ingredient whose outline can also be dragged.
 * Remount it with a new key to open another one.
 */
export function SpecEditor({
  kind,
  title,
  spec,
  session,
  stage,
  onChange,
}: {
  kind: SpecKind;
  title: string;
  spec: Spec;
  session: number;
  stage: Stage;
  onChange: (change: (spec: Spec) => Spec) => void;
}) {
  const [start] = useState({ title, spec });
  const [selected, setSelected] = useState<number | null>(null);
  const points = useMemo(() => specHandles(kind, spec), [kind, spec]);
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

  return (
    <>
      {stage(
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
        )),
        () => setSelected(null)
      )}
      <div className="mt-3 flex min-h-8 flex-wrap items-center gap-3">
        <p className="text-sm text-stone-500 dark:text-stone-400">{HINTS[kind]}</p>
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
      <SpecDials
        title={start.title}
        panelId={`illustration-${kind}-${session}`}
        dials={specDials(kind, start.spec)}
        onChange={(values) => onChange((current) => ({ ...current, ...values }))}
      />
    </>
  );
}
