"use client";

import { useEffect, useRef } from "react";
import { useDialKitController, type DialConfig } from "dialkit";
import {
  TONES,
  splitTopping,
  toLabel,
  toppingKinds,
  toppingTone,
  type Topping,
} from "@/lib/illustration-maker";

const options = (values: string[]) => values.map((value) => ({ value, label: toLabel(value) }));

/** Dials for the selected topping. Remount it with a new key to edit another one. */
export function ToppingDials({
  topping,
  panelId,
  onChange,
}: {
  topping: Topping;
  panelId: string;
  onChange: (change: Pick<Topping, "name" | "tone" | "size" | "turn">) => void;
}) {
  const [kind, first] = splitTopping(topping.name);
  const variants = toppingKinds(kind);
  const config: DialConfig = {
    ...(variants.length > 1 && {
      variant: { type: "select", options: options(variants), default: first },
    }),
    color: { type: "select", options: options(TONES), default: topping.tone },
    size: [topping.size, 0.5, 2, 0.05],
    turn: [topping.turn, -180, 180, 1],
  };
  const { values, setValue } = useDialKitController(`Topping: ${toLabel(kind)}`, config, {
    id: panelId,
  });
  const {
    variant = first,
    color,
    size,
    turn,
  } = values as unknown as {
    variant?: string;
    color: string;
    size: number;
    turn: number;
  };
  const name = `${kind}/${variant}`;

  // A new variant takes its own color, unless the old one had been recolored.
  const lastName = useRef(name);
  useEffect(() => {
    if (lastName.current === name) return;
    if (color === toppingTone(lastName.current)) setValue("color", toppingTone(name));
    lastName.current = name;
  }, [name, color, setValue]);

  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  useEffect(() => latest.current({ name, tone: color, size, turn }), [name, color, size, turn]);

  return null;
}
