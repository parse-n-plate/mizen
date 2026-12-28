"use client";

import { useEffect, useRef } from "react";
import { useDialKit } from "dialkit";
import { toLabel, type Topping } from "@/lib/illustration-maker";

/** Dials for the selected topping. Remount it with a new key to edit another one. */
export function ToppingDials({
  topping,
  panelId,
  onChange,
}: {
  topping: Topping;
  panelId: string;
  onChange: (change: Pick<Topping, "size" | "turn">) => void;
}) {
  const { size, turn } = useDialKit(
    `Topping: ${toLabel(topping.name)}`,
    { size: [topping.size, 0.5, 2, 0.05], turn: [topping.turn, -180, 180, 1] },
    { id: panelId }
  );

  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => latest.current({ size, turn }), [size, turn]);

  return null;
}
