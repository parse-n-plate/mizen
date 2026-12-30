import { useEffect } from "react";
import { readDraft, writeDraft } from "./draft";
import { marksImage, marksText, type AllMarks } from "./marks";

const KEY = "mizen-illustration-browser";

/** Each browser has its own annotations, so each one gets its own files. */
const browserId = () => {
  const id = readDraft<string>(KEY, () => {}) ?? Math.random().toString(36).slice(2, 10);
  writeDraft(KEY, id);
  return id;
};

async function save(marks: AllMarks) {
  const all = Object.values(marks);
  const form = new FormData();
  form.set("browser", browserId());
  form.set("text", marksText(all));
  form.set("image", await marksImage(all));
  await fetch("/api/illustration-notes", { method: "POST", body: form });
}

/** Locally, keeps a copy of the annotations in `.illustration-notes/`. */
export function useSavedNotes(marks: AllMarks) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !Object.keys(marks).length) return;
    const timer = setTimeout(() => {
      // The browser still has them, and Copy still works.
      save(marks).catch((error) => console.warn("Couldn't save the annotations", error));
    }, 800);
    return () => clearTimeout(timer);
  }, [marks]);
}
