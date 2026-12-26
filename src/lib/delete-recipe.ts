import { toast } from "sonner";
import { deleteSavedRecipe } from "@/lib/recipe-store";

/**
 * Deleting a recipe with an Undo window.
 *
 * The recipe is hidden right away and the delete only happens once the
 * window passes. The state lives at module level so the window survives
 * navigation: deleting from the recipe page, landing on the library and
 * pressing Undo there still works. Lists read `getHiddenRecipeIds()` and skip
 * those rows, so Undo (or a failed request) puts the row back where it was.
 */

export const UNDO_WINDOW_MS = 5000;

interface PendingDelete {
  timer: ReturnType<typeof setTimeout>;
  onError?: () => void;
}

const pending = new Map<string, PendingDelete>();
// Pending deletes plus ones the server has confirmed. Lists may still hold the row.
let hiddenIds: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
let pageHideBound = false;

function setHidden(id: string, hidden: boolean) {
  if (hiddenIds.has(id) === hidden) return;
  const next = new Set(hiddenIds);
  if (hidden) next.add(id);
  else next.delete(id);
  hiddenIds = next;
  listeners.forEach((listener) => listener());
}

export function subscribeHiddenRecipes(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHiddenRecipeIds(): ReadonlySet<string> {
  return hiddenIds;
}

const EMPTY: ReadonlySet<string> = new Set();
export function getServerHiddenRecipeIds(): ReadonlySet<string> {
  return EMPTY;
}

async function send(id: string, entry: PendingDelete, keepalive = false) {
  pending.delete(id);
  clearTimeout(entry.timer);
  try {
    await deleteSavedRecipe(id, { keepalive });
  } catch {
    setHidden(id, false);
    entry.onError?.();
  }
}

function bindPageHide() {
  if (pageHideBound || typeof window === "undefined") return;
  pageHideBound = true;
  // Closing the tab during the window must not cancel the delete.
  window.addEventListener("pagehide", () => flushRecipeDeletes(true));
}

/** Hide the recipe now and delete it after `delayMs` unless undone. */
export function scheduleRecipeDelete(
  id: string,
  { delayMs = UNDO_WINDOW_MS, onError }: { delayMs?: number; onError?: () => void } = {}
) {
  bindPageHide();
  const existing = pending.get(id);
  if (existing) clearTimeout(existing.timer);

  const entry: PendingDelete = {
    onError,
    timer: setTimeout(() => {
      const current = pending.get(id);
      if (current) void send(id, current);
    }, delayMs),
  };
  pending.set(id, entry);
  setHidden(id, true);

  return {
    /** Cancel the delete and show the recipe again. Returns false if it was already sent. */
    undo() {
      const current = pending.get(id);
      if (!current) return false;
      clearTimeout(current.timer);
      pending.delete(id);
      setHidden(id, false);
      return true;
    },
    /** Send the delete now instead of waiting. */
    flush() {
      const current = pending.get(id);
      return current ? send(id, current) : Promise.resolve();
    },
  };
}

/** Send every waiting delete now. `keepalive` lets the requests outlive the page. */
export function flushRecipeDeletes(keepalive = false) {
  return Promise.all([...pending].map(([id, entry]) => send(id, entry, keepalive)));
}

/** Delete with the standard toast: "Recipe deleted" plus an Undo button. */
export function deleteRecipeWithUndo(id: string, title?: string) {
  const toastId = `recipe-deleted-${id}`;
  const scheduled = scheduleRecipeDelete(id, {
    onError: () => {
      toast.dismiss(toastId);
      toast.error("Couldn't delete that recipe. Please try again.");
    },
  });

  toast("Recipe deleted", {
    id: toastId,
    description: title,
    duration: UNDO_WINDOW_MS,
    action: {
      label: "Undo",
      onClick: () => {
        scheduled.undo();
      },
    },
    // Closing the toast early gives up the chance to undo.
    onDismiss: () => void scheduled.flush(),
  });

  // The toast timer pauses on hover but the delete does not, so take the toast
  // down when the window ends instead of leaving an Undo that no longer works.
  setTimeout(() => toast.dismiss(toastId), UNDO_WINDOW_MS);

  return scheduled;
}
