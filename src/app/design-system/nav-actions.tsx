"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import Moon from "@solar-icons/react/csr/weather/Moon";
import Sun from "@solar-icons/react/csr/weather/Sun";
import { Button } from "@/components/ui/button";
import { getTheme, setTheme } from "@/lib/theme";

function getResolvedDarkMode() {
  if (typeof window === "undefined") return false;

  const theme = getTheme();
  if (theme === "dark") return true;
  if (theme === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function subscribeToThemeChanges(onChange: () => void) {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleChange = () => onChange();

  mediaQuery.addEventListener("change", handleChange);
  window.addEventListener("storage", handleChange);
  window.addEventListener("mizen-theme-change", handleChange);

  return () => {
    mediaQuery.removeEventListener("change", handleChange);
    window.removeEventListener("storage", handleChange);
    window.removeEventListener("mizen-theme-change", handleChange);
  };
}

export function DesignSystemNavActions() {
  const isDark = useSyncExternalStore(subscribeToThemeChanges, getResolvedDarkMode, () => false);

  const handleThemeToggle = () => {
    const nextIsDark = !isDark;
    setTheme(nextIsDark ? "dark" : "light");
    window.dispatchEvent(new Event("mizen-theme-change"));
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        asChild
        variant="ghost"
        size="icon-sm"
        className="text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
      >
        <Link
          href="https://github.com/parse-n-plate/mizen"
          target="_blank"
          rel="noreferrer"
          aria-label="Open Mizen on GitHub"
        >
          {/* Brand mark: Solar has no brand icons. */}
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.1c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
          </svg>
        </Link>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={isDark}
        onClick={handleThemeToggle}
      >
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </Button>
      <Button asChild size="sm" className="press-scale">
        <Link href="/">Open app</Link>
      </Button>
    </div>
  );
}
