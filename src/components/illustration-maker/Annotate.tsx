import { useEffect, useRef, useState } from "react";
import { Draw, nextId, type Stroke } from "drawesome";
import "drawesome/styles.css";
import { useIsMobile } from "@/hooks/useIsMobile";
import { BOARD } from "./marks";

/** Pens to draw over an illustration with. It fills its parent, and the pens sit below it. */
export function Annotate({
  strokes,
  dark,
  drawing,
  onChange,
}: {
  strokes: Stroke[];
  /** Whether the drawing is on a dark background, which needs light ink. */
  dark: boolean;
  /** Whether the pens are out. What was drawn stays in view either way. */
  drawing: boolean;
  onChange: (strokes: Stroke[]) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const narrow = useIsMobile();
  // Ids start over on every visit, so saved strokes take new ones.
  const [start] = useState(() => strokes.map((stroke) => ({ ...stroke, id: nextId() })));

  // The pens' shortcuts work once something in here has focus.
  useEffect(() => {
    if (drawing) (box.current?.firstElementChild as HTMLElement | null)?.focus();
  }, [drawing]);

  return (
    <div ref={box} className="absolute inset-0">
      <Draw
        board={{ w: BOARD, h: BOARD }}
        background="transparent"
        theme={dark ? "dark" : "light"}
        initialStrokes={start}
        onChange={onChange}
        chrome={drawing}
        shortcuts={drawing}
        inset={-100}
        style={{ overflow: "visible", outline: "none" }}
        tools={narrow ? ["pen", "highlighter"] : ["pencil", "pen", "marker", "highlighter"]}
        controls={{
          minimize: false,
          opacity: false,
          ...(narrow && { size: false, clear: false, custom: false }),
        }}
      />
    </div>
  );
}
