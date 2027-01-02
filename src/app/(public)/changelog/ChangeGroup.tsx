"use client";

import { useState, type ReactNode } from "react";
import { Collapsible } from "@base-ui/react/collapsible";
import AltArrowDown from "@solar-icons/react/csr/arrows/AltArrowDown";
import { cn } from "@/lib/utils";
import styles from "./change-group.module.css";

// Looks like the ingredient groups in Prep.
export function ChangeGroup({
  label,
  release,
  children,
}: {
  label: string;
  release: string;
  children: ReactNode;
}) {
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
      <h3>
        <Collapsible.Trigger className="-mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left font-sans text-base font-semibold leading-6 text-stone-950 transition-none hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-mizen-blue dark:text-stone-50 dark:hover:bg-stone-800">
          {label}
          <span className="sr-only">in {release}</span>
          <AltArrowDown
            aria-hidden="true"
            className={cn(styles.arrow, "text-stone-500 dark:text-stone-400")}
          />
        </Collapsible.Trigger>
      </h3>
      <Collapsible.Panel hiddenUntilFound className={styles.panel}>
        <div className={styles.content}>{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
