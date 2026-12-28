/**
 * Writes every illustration in the catalog to public/assets/illustrations.
 * Run with --check to fail when the exported files are out of date.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { catalog } from "./catalog.mjs";
import { renderSvg } from "./render.mjs";

const out = fileURLToPath(new URL("../public/assets/illustrations/", import.meta.url));
const check = process.argv.includes("--check");
mkdirSync(out, { recursive: true });

const existing = new Set(readdirSync(out).filter((file) => file.endsWith(".svg")));
const stale = [];
for (const item of catalog) {
  const file = `${item.id}.svg`;
  const svg = renderSvg(item);
  if (!existing.has(file) || readFileSync(out + file, "utf8") !== svg) {
    stale.push(file);
    if (!check) writeFileSync(out + file, svg);
  }
  existing.delete(file);
}

if (existing.size) console.warn(`Not in the catalog: ${[...existing].join(", ")}`);
if (check && (stale.length || existing.size)) {
  console.error(`Out of date: ${stale.join(", ") || "none"}. Run npm run illustrations.`);
  process.exit(1);
}
console.log(
  check
    ? "Illustrations are up to date."
    : `Updated ${stale.length} of ${catalog.length} illustrations.`
);
