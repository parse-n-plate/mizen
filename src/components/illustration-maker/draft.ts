/** Reads a saved draft. `check` should throw if the draft can no longer be drawn. */
export function readDraft<T>(key: string, check: (draft: T) => unknown): T | null {
  try {
    const draft = JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
    if (draft) check(draft);
    return draft;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, draft: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // Storage can be full or blocked. The maker still works without it.
  }
}
