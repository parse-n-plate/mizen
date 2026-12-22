"use client";

import { useCallback, useSyncExternalStore } from "react";
import { accountsEnabled } from "@/lib/accounts";
import { useUser } from "@/hooks/useUser";

/**
 * Also read by the early-splash script in the root layout, so returning visitors
 * see the splash instead of a flash of the product page.
 */
export const APP_SEEN_KEY = "mizen:core-app-seen";
const APP_SEEN_EVENT = "mizen:app-seen-changed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(APP_SEEN_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(APP_SEEN_EVENT, onChange);
  };
}

function readAppSeen(): boolean {
  try {
    return localStorage.getItem(APP_SEEN_KEY) === "true";
  } catch {
    return false;
  }
}

// null until hydrated, so callers can avoid flashing the product page.
const readServerSnapshot = () => null;

export function markAppEntered() {
  try {
    localStorage.setItem(APP_SEEN_KEY, "true");
  } catch {
    /* storage unavailable: the app still works for this page view */
  }
  window.dispatchEvent(new Event(APP_SEEN_EVENT));
}

/**
 * Whether this visitor should see the app (library, sidebar, quick add) rather
 * than the product page. With accounts, that means being signed in. Without
 * accounts, it means this browser has opened the app before.
 */
export function useAppAccess() {
  const { user, loading: userLoading } = useUser();
  const localSeen = useSyncExternalStore<boolean | null>(
    subscribe,
    readAppSeen,
    readServerSnapshot
  );
  const enterApp = useCallback(() => markAppEntered(), []);

  if (accountsEnabled) {
    return { inApp: !!user, loading: userLoading, user, enterApp };
  }
  return { inApp: localSeen === true, loading: localSeen === null, user: null, enterApp };
}
