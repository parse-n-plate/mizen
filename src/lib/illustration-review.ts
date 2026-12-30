import { catalog } from "../../illustrations/catalog.mjs";
import { pantryShelves } from "../../illustrations/pantry/entries.mjs";
import { SHELVES, drawDraft, type Starter } from "@/lib/illustration-maker";

export type Verdict = "accept" | "edit";
export type Review = {
  verdict: Verdict;
  note: string;
  /** Which version of the drawing this was about. */
  version: string;
  at: string;
};
export type Reviews = Record<string, Review>;
export type Status = "todo" | Verdict;

/** An icon to go through, with what it can be filtered by. */
export type Item = {
  id: string;
  icon: Starter;
  section: string;
  batch: string;
  version: string;
};

const pantry = new Set(
  Object.values(pantryShelves as Record<string, { id: string }[]>).flatMap((entries) =>
    entries.map(({ id }) => id)
  )
);
const entries = new Map(
  (catalog as unknown as { id: string; original?: string; figma?: unknown }[]).map((entry) => [
    entry.id,
    entry,
  ])
);

const batchOf = (id: string) => {
  if (pantry.has(id)) return "Pantry";
  const entry = entries.get(id);
  if (entry?.original) return "Original artwork";
  return entry?.figma ? "Figma sheets" : "First set";
};

/** Changes whenever the drawing does. */
async function versionOf(svg: string) {
  const hash = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(svg));
  return Array.from(new Uint8Array(hash).slice(0, 4), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

/** Every icon, in the order they are listed. */
export const reviewItems = (): Promise<Item[]> =>
  Promise.all(
    SHELVES.flatMap(({ title, icons }) =>
      icons.map(async (icon) => ({
        id: icon.from,
        icon,
        section: title,
        batch: batchOf(icon.from),
        version: await versionOf(drawDraft(icon.from, icon)),
      }))
    )
  );

/** A choice only counts for the version it was made about. */
export const statusOf = ({ id, version }: Item, reviews: Reviews): Status =>
  reviews[id]?.version === version ? reviews[id].verdict : "todo";

/** Every icon marked to edit, to paste into a chat. */
export const editsText = (items: Item[], reviews: Reviews): string =>
  items
    .filter((item) => statusOf(item, reviews) === "edit")
    .map(({ id, icon }) => `- ${icon.name} (${id}): ${reviews[id].note || "no note"}`)
    .join("\n");
