"use client";

import { useState, type ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import styles from "./what-changed.module.css";

export function WhatChanged({ title, children }: { title: string; children: ReactNode }) {
  const [instant, setInstant] = useState(false);

  return (
    <Collapsible.Root
      className={styles.root}
      data-instant={instant}
      onOpenChange={(_open, { event }) => {
        // Only a pointer click animates. The keyboard and the browser's page search open it at once.
        setInstant(!("detail" in event && Number(event.detail) > 0));
      }}
    >
      <Collapsible.Trigger className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-stone-100 pl-3 pr-2.5 font-sans text-sm font-medium text-stone-600 transition-none after:absolute after:-inset-y-1.5 after:inset-x-0 after:content-[''] hover:bg-stone-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mizen-blue dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700">
        What changed
        <span className="sr-only">in {title}</span>
        <AltArrowDown aria-hidden="true" className={styles.arrow} />
      </Collapsible.Trigger>
      <Collapsible.Panel hiddenUntilFound className={styles.panel}>
        <div className={styles.content}>{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
