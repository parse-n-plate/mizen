"use client";

import { useEffect, useRef, useState } from "react";
import { useDialKitController, type DialConfig } from "dialkit";
import { toLabel, type Spec, type SpecDial } from "@/lib/illustration-maker";

/**
 * Dials for one tool, ingredient or drawing. Returns a function that turns one of them.
 * The dials are fixed on first use, so remount the editor to open another illustration.
 */
export function useSpecDials({
  title,
  panelId,
  dials,
  onChange,
}: {
  title: string;
  panelId: string;
  dials: SpecDial[];
  onChange: (values: Spec) => void;
}) {
  const [config] = useState(() => {
    const folders: Record<string, DialConfig> = {};
    for (const dial of dials) {
      folders[dial.group] ??= {};
      folders[dial.group][dial.label] =
        "options" in dial
          ? {
              type: "select",
              options: dial.options.map((value) => ({ value, label: toLabel(value) })),
              default: dial.value,
            }
          : "range" in dial
            ? [dial.value, ...dial.range]
            : dial.value;
    }
    return folders;
  });
  const { values: current, setValue } = useDialKitController(title, config, { id: panelId });
  const values = current as Record<string, Record<string, string | number | boolean>>;

  const latest = useRef({ dials, onChange });
  useEffect(() => {
    latest.current = { dials, onChange };
  });
  useEffect(() => {
    latest.current.onChange(
      Object.fromEntries(
        latest.current.dials.map(({ key, group, label }) => [key, values[group][label]])
      )
    );
  }, [values]);

  return (key: string, value: string | number | boolean) => {
    const dial = dials.find((item) => item.key === key);
    if (dial) setValue(`${dial.group}.${dial.label}`, value);
  };
}
