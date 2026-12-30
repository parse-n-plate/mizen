import { useCallback, useEffect, useRef, useState } from "react";
import type { Review, Reviews } from "@/lib/illustration-review";
import { readDraft, writeDraft } from "./draft";

const KEY = "mizen-illustration-reviews";
const URL = "/api/illustration-review";
/** Locally the choices are a file, so they can be read without copying them out. */
const inFile = process.env.NODE_ENV === "development";

async function load(): Promise<Reviews> {
  if (!inFile) return readDraft<Reviews>(KEY, () => {}) ?? {};
  const response = await fetch(URL);
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return response.json();
}

async function store(id: string, review: Review | null, all: Reviews) {
  if (!inFile) return writeDraft(KEY, all);
  const response = await fetch(URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id, review }),
  });
  if (!response.ok) throw new Error(`Status ${response.status}`);
}

const changed = (reviews: Reviews, id: string, review: Review | null): Reviews => {
  const next = { ...reviews };
  if (review) next[id] = review;
  else delete next[id];
  return next;
};

/**
 * Everything decided so far. `null` until it has loaded. `onError` is given the icon
 * whose choice could not be saved, or nothing when the choices could not be loaded.
 */
export function useReviews(onError: (unsaved?: string) => void) {
  const [reviews, setReviews] = useState<Reviews | null>(null);
  const latest = useRef<Reviews>({});
  const failed = useRef(onError);
  useEffect(() => {
    failed.current = onError;
  });
  const show = useCallback((next: Reviews) => {
    latest.current = next;
    setReviews(next);
  }, []);

  useEffect(() => {
    let left = false;
    load().then(
      (saved) => !left && show(saved),
      () => !left && failed.current()
    );
    return () => {
      left = true;
    };
  }, [show]);

  /** Shows the choice right away, and takes it back if it could not be saved. */
  const save = useCallback(
    (id: string, review: Review | null) => {
      const before = latest.current[id] ?? null;
      show(changed(latest.current, id, review));
      store(id, review, latest.current).catch(() => {
        if ((latest.current[id] ?? null) === review) show(changed(latest.current, id, before));
        failed.current(id);
      });
    },
    [show]
  );
  return { reviews, save };
}
