import { toSvg, type Stroke } from "drawesome";
import { drawDraft, originalOf, toId, type Draft } from "@/lib/illustration-maker";
import { readDraft, writeDraft } from "./draft";

/** Annotations are drawn on a square of this size, with room around the drawing for notes. */
export const BOARD = 640;
export const MARGIN = 64;

/** What was drawn on an illustration, and how it looked at the time. */
export type Marks = { draft: Draft; backdrop: string; strokes: Stroke[] };
export type AllMarks = Record<string, Marks>;

const KEY = "mizen-illustration-marks";

export const readMarks = (): AllMarks =>
  readDraft<AllMarks>(KEY, (all) =>
    Object.values(all).forEach(({ draft, strokes }) => {
      drawDraft("marks", draft);
      toSvg(strokes, BOARD, BOARD, null);
    })
  ) ?? {};

export const writeMarks = (all: AllMarks) => writeDraft(KEY, all);

/** Saves what was drawn on one illustration. No strokes means there is nothing to keep. */
export const saveMarks = (key: string, marks: Marks): AllMarks => {
  const all = readMarks();
  if (marks.strokes.length) all[key] = marks;
  else delete all[key];
  writeMarks(all);
  return all;
};

/** Saved icons keep their marks under their own id. Random ones have none, so go by looks. */
export const marksKey = (draft: Draft) => {
  if (draft.from) return draft.from;
  let hash = 0;
  for (const letter of drawDraft("marks", draft)) hash = (hash * 31 + letter.charCodeAt(0)) | 0;
  return `random-${hash}`;
};

/** Says which illustration a picture is of, and whether it is the saved version. */
const captionOf = (draft: Draft) => {
  const original = originalOf(draft.from);
  const name = draft.name || "Untitled";
  if (!original) return `${name} (not saved)`;
  const same = drawDraft("marks", original) === drawDraft("marks", draft);
  const id = toId(name) === draft.from ? "" : ` · ${draft.from}`;
  return `${name}${id}${same ? "" : " (changed)"}`;
};

const load = async (svg: string) => {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  return image;
};

/** One picture of every annotated illustration, each with its name underneath. */
export async function marksImage(all: Marks[]): Promise<Blob> {
  const columns = Math.min(4, Math.ceil(Math.sqrt(all.length)));
  const tile = all.length === 1 ? 960 : 640;
  const caption = 56;
  const canvas = document.createElement("canvas");
  canvas.width = columns * tile;
  canvas.height = Math.ceil(all.length / columns) * (tile + caption);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = "500 24px system-ui, sans-serif";
  const inset = (tile * MARGIN) / BOARD;
  for (const [index, { draft, backdrop, strokes }] of all.entries()) {
    const x = (index % columns) * tile;
    const y = Math.floor(index / columns) * (tile + caption);
    // Large enough to stay sharp, as some browsers draw an SVG at its own size first.
    const size = tile - inset * 2;
    const svg = drawDraft("marks", draft).replace(
      /width="\d+" height="\d+"/,
      `width="${size}" height="${size}"`
    );
    const [drawing, marks] = await Promise.all([
      load(svg),
      load(toSvg(strokes, BOARD, BOARD, null)),
    ]);
    context.fillStyle = backdrop;
    context.fillRect(x, y, tile, tile);
    context.drawImage(drawing, x + inset, y + inset, size, size);
    context.drawImage(marks, x, y, tile, tile);
    context.fillStyle = "#1c1917";
    context.fillText(captionOf(draft), x + tile / 2, y + tile + caption / 2, tile - 32);
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/png")
  );
}
