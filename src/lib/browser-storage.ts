/**
 * localStorage that never throws. Browsers can block it (private modes, strict
 * settings) or refuse writes when it is full, and a preference is not worth a crash.
 */

export function readStored(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Pass null to remove the key. Returns false when the browser refused the write. */
export function writeStored(key: string, value: string | null): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
