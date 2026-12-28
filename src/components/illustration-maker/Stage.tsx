"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** The element over the drawing. Editors sit beside it, so their handles are sent there. */
export const StageSlot = createContext<HTMLElement | null>(null);

export function OnStage({ onDeselect, children }: { onDeselect: () => void; children: ReactNode }) {
  const slot = useContext(StageSlot);
  if (!slot) return null;
  return createPortal(
    <div
      className="absolute inset-0"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onDeselect();
      }}
    >
      {children}
    </div>,
    slot
  );
}
