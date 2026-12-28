"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  specDials,
  specEntry,
  specHandles,
  specStarters,
  specSvg,
  type Point,
  type Spec,
  type SpecKind,
} from "@/lib/illustration-maker";
import { readDraft, writeDraft } from "./draft";
import { SpecDials } from "./SpecDials";
import { StageHandle } from "./StageHandle";
import { Workbench } from "./Workbench";

type Draft = { name: string; spec: Spec };

// Counts across tabs, so a panel never picks up values from an earlier one.
let sessions = 0;

const tenths = (value: number) => Math.round(value * 10) / 10;
const clamp = (value: number) => Math.min(126, Math.max(2, value));

const HINTS: Record<SpecKind, string> = {
  tool: "Turn the dials to change the handle and the head.",
  ingredient: "Drag the points to reshape the outline. The dials set everything else.",
  drawing: "The shape is fixed. Turn the dials to change its colors, size and lean.",
};

/** Edits a tool, a drawing, or an ingredient whose outline can also be dragged. */
export function SpecEditor({ kind, tabs }: { kind: SpecKind; tabs: ReactNode }) {
  const draftKey = `mizen-illustration-draft-${kind}`;
  const starters = useMemo(
    () =>
      specStarters(kind).map((item) => ({
        ...item,
        svg: specSvg(kind, `starter-${item.id}`, item.spec),
      })),
    [kind]
  );

  const [open, setOpen] = useState(() => {
    const draft =
      readDraft<Draft>(draftKey, ({ spec }) => specSvg(kind, "draft", spec)) ?? starters[0];
    return { session: ++sessions, name: draft.name, spec: draft.spec };
  });
  const [name, setName] = useState(open.name);
  const [spec, setSpec] = useState(open.spec);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => writeDraft(draftKey, { name, spec }), [draftKey, name, spec]);

  const draw = useCallback((id: string) => specSvg(kind, id, spec), [kind, spec]);
  const points = useMemo(() => specHandles(kind, spec), [kind, spec]);
  const reshaped = spec.nudges?.some(([x, y]) => x || y);

  const start = (draft: Draft) => {
    setOpen({ session: ++sessions, name: draft.name, spec: draft.spec });
    setName(draft.name);
    setSpec(draft.spec);
    setSelected(null);
  };

  /** Moves a point by storing how far it sits from where the dials put it. */
  const nudge = (index: number, target: Point | null) =>
    setSpec((current) => {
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
    <Workbench
      tabs={tabs}
      name={name}
      onName={setName}
      draw={draw}
      entry={() => specEntry(kind, name, spec)}
      starters={starters}
      onOpen={start}
      onDeselect={() => setSelected(null)}
      handles={points.map(([x, y], index) => (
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
    >
      <div className="mt-3 flex min-h-8 flex-wrap items-center gap-3">
        <p className="text-sm text-stone-500 dark:text-stone-400">{HINTS[kind]}</p>
        {reshaped && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSpec((current) => ({ ...current, nudges: undefined }))}
          >
            Reset outline
          </Button>
        )}
      </div>
      <SpecDials
        key={open.session}
        title={open.name}
        panelId={`illustration-${kind}-${open.session}`}
        dials={specDials(kind, open.spec)}
        onChange={(values) => setSpec((current) => ({ ...current, ...values }))}
      />
    </Workbench>
  );
}
