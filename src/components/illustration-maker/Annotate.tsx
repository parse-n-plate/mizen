import { useEffect, useRef, useState } from "react";
import { Draw, nextId, type Stroke } from "drawesome";
import "drawesome/styles.css";
import { useIsMobile } from "@/hooks/useIsMobile";
import { BOARD } from "./marks";

/** Pens to draw over an illustration with. It fills its parent, and the pens sit below it. */
export function Annotate({
  strokes,
  dark,
  onChange,
}: {
  strokes: Stroke[];
  /** Whether the drawing is on a dark background, which needs light ink. */
  dark: boolean;
  onChange: (strokes: Stroke[]) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const narrow = useIsMobile();
  // Ids start over on every visit, so saved strokes take new ones.
  const [start] = useState(() => strokes.map((stroke) => ({ ...stroke, id: nextId() })));

  // The pens' shortcuts work once something in here has focus.
  useEffect(() => {
    (box.current?.firstElementChild as HTMLElement | null)?.focus();
  }, []);

  return (
    <div ref={box} className="absolute inset-0">
      <Draw
        board={{ w: BOARD, h: BOARD }}
        background="transparent"
        theme={dark ? "dark" : "light"}
        initialStrokes={start}
        onChange={onChange}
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
