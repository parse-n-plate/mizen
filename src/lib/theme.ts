export type Theme = "light" | "dark" | "system";

/** On <html> while a light-only page, the homepage, is showing. */
const LIGHT_ONLY_ATTRIBUTE = "data-light-only";

export function getTheme(): Theme {
  if (typeof window === "undefined") return "system";
  try {
    return (localStorage.getItem("theme") as Theme) || "system";
  } catch {
    // The browser blocks storage, so there is no saved choice to read.
    return "system";
  }
}

/** Matches the page to the saved theme, or to the system when there is none. */
function applyTheme() {
  const root = document.documentElement;
  const theme = getTheme();
  const dark =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : theme === "dark";
  root.classList.toggle("dark", dark && !root.hasAttribute(LIGHT_ONLY_ATTRIBUTE));
}

export function setTheme(theme: Theme) {
  try {
    if (theme === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", theme);
  } catch {
    // The choice can't be remembered without storage.
  }
  applyTheme();
}

/** Keeps the page light, whatever the theme is. Returns how to stop. */
export function holdLightTheme() {
  const root = document.documentElement;
  root.setAttribute(LIGHT_ONLY_ATTRIBUTE, "");
  applyTheme();
  return () => {
    root.removeAttribute(LIGHT_ONLY_ATTRIBUTE);
    applyTheme();
  };
}

export function initThemeListener() {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", applyTheme);
  return () => mq.removeEventListener("change", applyTheme);
}

/**
 * For inline <head> scripts: whether this visit opens on the homepage. That is `/about`,
 * `/homepage`, or `/` with no Supabase session cookie in a browser that hasn't opened the app.
 */
export const SHOWS_HOMEPAGE_CHECK = `location.pathname==="/about"||location.pathname==="/homepage"||(location.pathname==="/"&&!/(?:^|;\\s*)sb-[^=]*-auth-token/.test(document.cookie)&&localStorage.getItem("mizen:core-app-seen")!=="true")`;

/** Inline <head> script: turns dark mode on before first paint, except on the light-only homepage. */
export const themeHeadScript = `(function(){try{if(${SHOWS_HOMEPAGE_CHECK})return;var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme:dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})()`;
