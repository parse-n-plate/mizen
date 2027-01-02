import { useCallback, useEffect, useState } from "react";

/**
 * Items that fill the screen for a moment and then leave on their own, for the note's
 * easter eggs. Starting again swaps in a new batch and restarts the clock.
 */
export function useBurst<T extends object>(visibleMs: number) {
  const [state, setState] = useState<{ run: number; items: (T & { id: string; order: number })[] }>(
    { run: 0, items: [] }
  );
  const { run, items } = state;

  useEffect(() => {
    if (!run) return;
    const timer = setTimeout(() => setState((now) => ({ ...now, items: [] })), visibleMs);
    return () => clearTimeout(timer);
  }, [run, visibleMs]);

  const start = useCallback((next: T[]) => {
    setState((now) => ({
      run: now.run + 1,
      items: next.map((item, order) => ({ ...item, order, id: `${now.run + 1}-${order}` })),
    }));
  }, []);
  const remove = useCallback((id: string) => {
    setState((now) => ({ ...now, items: now.items.filter((item) => item.id !== id) }));
  }, []);

  return { started: run > 0, items, start, remove };
}
