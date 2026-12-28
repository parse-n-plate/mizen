"use client";

import { useEffect, useRef, useState } from "react";
import { drawDraft, type Draft } from "@/lib/illustration-maker";

/** A pause this long ends one change, so a whole drag is undone in one step. */
const PAUSE = 300;
const MOST = 100;

/** Editors tidy their data, so two drafts are the same when they look the same. */
const same = (a: Draft, b: Draft) =>
  a.name === b.name && drawDraft("draft", a) === drawDraft("draft", b);

/** Remembers earlier versions of a draft. `scope` starts a new history when it changes. */
export function useUndo(
  draft: Draft,
  scope: string,
  restore: (draft: Draft) => void,
  /** Leaves the shortcut to something else on the page. */
  paused: boolean
) {
  const [log, setLog] = useState<{ scope: string; past: Draft[] }>({ scope, past: [] });
  const past = log.scope === scope ? log.past : [];
  const settled = useRef(draft);
  const latest = useRef(draft);
  const held = useRef(false);

  useEffect(() => {
    latest.current = draft;
  }, [draft]);

  useEffect(() => {
    settled.current = latest.current;
  }, [scope]);

  useEffect(() => {
    if (draft === settled.current) return;
    let timer = 0;
    const settle = () => {
      // Pausing in the middle of a drag does not end it.
      if (held.current) {
        timer = window.setTimeout(settle, PAUSE);
        return;
      }
      const before = settled.current;
      settled.current = draft;
      if (same(before, draft)) return;
      setLog((now) => ({
        scope,
        past: [...(now.scope === scope ? now.past : []), before].slice(-MOST),
      }));
    };
    timer = window.setTimeout(settle, PAUSE);
    return () => clearTimeout(timer);
  }, [draft, scope]);

  const undo = () => {
    // A change that has not settled yet is the one to take back.
    const pending = !same(settled.current, draft);
    const target = pending ? settled.current : past.at(-1);
    if (!target) return;
    if (!pending) setLog({ scope, past: past.slice(0, -1) });
    settled.current = target;
    restore(target);
  };

  const pressed = useRef<(() => void) | null>(undo);
  useEffect(() => {
    pressed.current = paused ? null : undo;
  });
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (event.key !== "z" || !(event.metaKey || event.ctrlKey) || event.shiftKey) return;
      // Text fields have an undo of their own.
      if (!pressed.current || (event.target as HTMLElement).closest?.("input, textarea")) return;
      event.preventDefault();
      pressed.current();
    };
    const hold = () => (held.current = true);
    const release = () => (held.current = false);
    // Before anything else, as the drawing's handles keep some of these to themselves.
    const pointer = { capture: true };
    addEventListener("keydown", shortcut);
    addEventListener("pointerdown", hold, pointer);
    addEventListener("pointerup", release, pointer);
    addEventListener("pointercancel", release, pointer);
    return () => {
      removeEventListener("keydown", shortcut);
      removeEventListener("pointerdown", hold, pointer);
      removeEventListener("pointerup", release, pointer);
      removeEventListener("pointercancel", release, pointer);
    };
  }, []);

  return { undo, canUndo: past.length > 0 };
}
