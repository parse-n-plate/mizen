import { readStored, writeStored } from "@/lib/browser-storage";

export type NumberFormat = "fractions" | "decimals";

export function getNumberFormat(): NumberFormat {
  if (typeof window === "undefined") return "fractions";
  return (readStored("numberFormat") as NumberFormat) || "fractions";
}

export function setNumberFormat(format: NumberFormat) {
  if (format === "fractions") {
    writeStored("numberFormat", null);
  } else {
    writeStored("numberFormat", format);
  }
}
