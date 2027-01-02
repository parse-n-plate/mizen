"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/EmptyState";

/** Shown in place of a page that fails to render. */
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <EmptyState variant="pageError" alert onAction={reset} />
    </main>
  );
}
