"use client";

import { useEffect, useRef, useState } from "react";
import { useDialKit, type DialConfig } from "dialkit";
import { toLabel, type Spec, type SpecDial } from "@/lib/illustration-maker";

/** Dials for one tool, ingredient or drawing. Remount it with a new key to open another one. */
export function SpecDials({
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
  const values = useDialKit(title, config, { id: panelId }) as Record<
    string,
    Record<string, string | number | boolean>
  >;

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

  return null;
}
