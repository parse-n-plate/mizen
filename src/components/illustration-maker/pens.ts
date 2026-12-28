import { useState } from "react";
import { PEN_BY_ID, type PenId, type ToolId, type ToolState } from "drawesome";
import { readDraft, writeDraft } from "./draft";
import { BOARD } from "./marks";

const KEY = "mizen-illustration-pens";

/** The page the pens draw on reaches well past the drawing, so nothing is cut off. */
export const PAGE = { w: BOARD * 5, h: BOARD * 3 };
/** Where the drawing's square sits on it. Strokes are saved from this corner. */
export const PAGE_AT = { x: BOARD * 2, y: BOARD };

/** Which pen is in hand and how each is set up. Ink is shared, except by the highlighter. */
type Pens = { active: ToolId; ink: string | null; own: Partial<Record<PenId, string>> } & {
  sizes: Partial<Record<ToolId, number>>;
};

/** Pens stay as they were left, from one icon to the next and between visits. */
export function usePens(dark: boolean) {
  const [pens, setPens] = useState<Pens>(() => ({
    active: "pen",
    ink: null,
    own: {},
    sizes: {},
    ...readDraft<Pens>(KEY, ({ active }) => {
      if (active !== "eraser" && !PEN_BY_ID[active]) throw new Error();
    }),
  }));
  const change = (update: Partial<Pens>) => {
    const next = { ...pens, ...update };
    setPens(next);
    writeDraft(KEY, next);
  };
  const { active, ink, own, sizes } = pens;
  const pen = PEN_BY_ID[active === "eraser" ? "pen" : active];
  const inkFor = (id: PenId) =>
    own[id] ?? PEN_BY_ID[id].defaultColor ?? ink ?? (dark ? "#f2f1ef" : "#111111");
  const tool: ToolState = {
    active,
    color: inkFor(pen.id),
    size: sizes[pen.id] ?? pen.defaultSize,
    opacity: pen.defaultOpacity,
    eraserSize: sizes.eraser ?? 28,
  };
  return {
    tool,
    inkFor,
    select: (id: ToolId) => change({ active: id }),
    adjust: ({ color, size, eraserSize }: Partial<ToolState>) =>
      change({
        ...(color && (pen.defaultColor ? { own: { ...own, [pen.id]: color } } : { ink: color })),
        sizes: {
          ...sizes,
          ...(size && { [pen.id]: size }),
          ...(eraserSize && { eraser: eraserSize }),
        },
      }),
  };
}
