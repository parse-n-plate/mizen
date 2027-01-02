import { toSvg, type Stroke } from "drawesome";
import {
  drawDraft,
  originalOf,
  paintName,
  toLabel,
  toppingLabel,
  type Draft,
} from "@/lib/illustration-maker";
import { readDraft, writeDraft } from "./draft";

/** Annotations are drawn on a square of this size, with room around the drawing for notes. */
export const BOARD = 640;
export const MARGIN = 64;

/** A shape that was commented on: its part of a dish, if any, and its color. */
type Target = { part: string; paint: string };
/** A comment on a spot, or on an area when it has a size. */
export type Comment = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targets: Target[];
  text: string;
};

/** What was said and drawn about an illustration, and how it looked at the time. */
export type Marks = { draft: Draft; backdrop: string; strokes: Stroke[]; comments: Comment[] };
export type AllMarks = Record<string, Marks>;

/** Strokes shifted by a distance. */
export const moveStrokes = (strokes: Stroke[], x: number, y: number): Stroke[] =>
  strokes.map((stroke) => ({
    ...stroke,
    points: stroke.points.map(([px, py, force]) => [px + x, py + y, force]),
  }));

const KEY = "mizen-illustration-marks";

export const readMarks = (): AllMarks =>
  readDraft<AllMarks>(KEY, (all) =>
    Object.values(all).forEach((marks) => {
      drawDraft("marks", marks.draft);
      toSvg(marks.strokes, BOARD, BOARD, null);
      // Saved before there were comments.
      marks.comments ??= [];
    })
  ) ?? {};

export const writeMarks = (all: AllMarks) => writeDraft(KEY, all);

/** Saves the marks on one illustration, or forgets it once there are none. */
export const saveMarks = (key: string, marks: Marks): AllMarks => {
  const all = readMarks();
  if (marks.strokes.length || marks.comments.length) all[key] = marks;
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

/** What to call a shape, such as "Half egg, yolk main". */
export const partName = ({ part, paint }: Target) => {
  const [, accent] = /^accent \d+ (.+)$/.exec(part) ?? [];
  const name = accent ? toppingLabel(accent) : part && toLabel(part);
  return [name, paint && paintName(paint)].filter(Boolean).join(", ");
};

/** Places are given on the canvas of the illustration, which is 128 across. */
const toCanvas = (value: number) => Math.round(((value - MARGIN) / (BOARD - MARGIN * 2)) * 128);

/** Every comment as text, with enough detail to find what it is about in the source. */
export const marksText = (all: Marks[]) =>
  all
    .map(({ draft, comments, strokes }) => {
      const lines = comments.map(({ x, y, w, h, targets, text }, i) => {
        const from = `${toCanvas(x)},${toCanvas(y)}`;
        const at = w || h ? `area ${from} to ${toCanvas(x + w)},${toCanvas(y + h)}` : `at ${from}`;
        const on = targets.map((item) => {
          const place = item.part.startsWith("accent") ? ` (${item.part})` : "";
          return `${partName(item)}${place}`;
        });
        return `${i + 1}. ${text.trim()}\n   ${[at, ...on].join("; ")}`;
      });
      if (strokes.length) lines.push("Also drawn on. See the image.");
      const original = originalOf(draft.from);
      const changed = !original || drawDraft("marks", original) !== drawDraft("marks", draft);
      if (changed) lines.push(`Data: ${JSON.stringify({ [draft.kind]: draft.data })}`);
      return `## ${captionOf(draft)}${draft.from && ` [${draft.from}]`}\n${lines.join("\n")}`;
    })
    .join("\n\n");

/** Says which illustration a picture is of, and whether it is the saved version. */
const captionOf = (draft: Draft) => {
  const original = originalOf(draft.from);
  const name = draft.name || "Untitled";
  if (!original) return `${name} (not saved)`;
  const same = drawDraft("marks", original) === drawDraft("marks", draft);
  return `${name}${same ? "" : " (changed)"}`;
};

const load = async (svg: string) => {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  return image;
};

/** The square to show: the usual one, or larger when something was marked outside it. */
const frameOf = ({ strokes, comments }: Marks) => {
  const spots = [
    ...strokes
      .filter(({ erase }) => !erase)
      .flatMap(({ points, size }) => points.map(([x, y]) => ({ x, y, w: 0, h: 0, room: size }))),
    ...comments.map((comment) => ({ ...comment, room: 20 })),
  ];
  const left = Math.min(0, ...spots.map(({ x, room }) => x - room));
  const top = Math.min(0, ...spots.map(({ y, room }) => y - room));
  const width = Math.max(BOARD, ...spots.map(({ x, w, room }) => x + w + room)) - left;
  const height = Math.max(BOARD, ...spots.map(({ y, h, room }) => y + h + room)) - top;
  const side = Math.max(width, height);
  return { x: left - (side - width) / 2, y: top - (side - height) / 2, side };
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
  for (const [index, marked] of all.entries()) {
    const { draft, backdrop, strokes, comments } = marked;
    const frame = frameOf(marked);
    const unit = tile / frame.side;
    const x = (index % columns) * tile;
    const y = Math.floor(index / columns) * (tile + caption);
    // Large enough to stay sharp, as some browsers draw an SVG at its own size first.
    const size = (BOARD - MARGIN * 2) * unit;
    const svg = drawDraft("marks", draft).replace(
      /width="\d+" height="\d+"/,
      `width="${size}" height="${size}"`
    );
    const [drawing, marks] = await Promise.all([
      load(svg),
      load(toSvg(moveStrokes(strokes, -frame.x, -frame.y), frame.side, frame.side, null)),
    ]);
    context.fillStyle = backdrop;
    context.fillRect(x, y, tile, tile);
    context.drawImage(
      drawing,
      x + (MARGIN - frame.x) * unit,
      y + (MARGIN - frame.y) * unit,
      size,
      size
    );
    context.drawImage(marks, x, y, tile, tile);
    comments.forEach(({ x: left, y: top, w, h }, i) => {
      const [cx, cy] = [x + (left - frame.x) * unit, y + (top - frame.y) * unit];
      context.strokeStyle = context.fillStyle = "#18a1f7";
      context.lineWidth = 3;
      if (w || h) context.strokeRect(cx, cy, w * unit, h * unit);
      context.beginPath();
      context.arc(cx, cy, 18, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = context.fillStyle = "#ffffff";
      context.stroke();
      context.fillText(String(i + 1), cx, cy + 1);
    });
    context.fillStyle = "#1c1917";
    context.fillText(captionOf(draft), x + tile / 2, y + tile + caption / 2, tile - 32);
  }
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/png")
  );
}
