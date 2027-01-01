"use client";

import { useEffect } from "react";
import { EmptyState } from "@/components/EmptyState";
import "./globals.css";

/** The last resort, when the layout around every page fails. It has to bring its own document. */
export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <body>
        <title>Mizen</title>
        <main className="flex min-h-dvh items-center justify-center">
          <EmptyState variant="pageError" alert onAction={() => window.location.reload()} />
        </main>
      </body>
    </html>
  );
}
