import { useLayoutEffect } from "react";
import { holdLightTheme } from "@/lib/theme";

/** Shows the whole document in light mode while mounted, then puts the visitor's theme back. */
export function useLightOnly() {
  useLayoutEffect(holdLightTheme, []);
}
