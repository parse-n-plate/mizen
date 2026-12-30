import { toPathData } from "./geometry.mjs";
import { visiblePoints } from "./layers.mjs";

/** The whole canvas, or just the drawing when it is cropped, as x, y, width and height. */
function frame(layers, crop) {
  if (!crop) return [0, 0, 128, 128];
  const points = visiblePoints(layers);
  const [xs, ys] = [0, 1].map((axis) => points.map((point) => point[axis]));
  // Half a unit of room, because the uneven edge reaches past the shape.
  const [left, top] = [xs, ys].map((values) => Math.max(0, Math.floor(Math.min(...values) - 0.5)));
  const [right, bottom] = [xs, ys].map((v) => Math.min(128, Math.ceil(Math.max(...v) + 0.5)));
  return [left, top, right - left, bottom - top];
}

/** One illustration as a standalone SVG file. `named` labels the shapes of each part. */
export function renderSvg({ id, layers, edge, crop, named }) {
  const clips = [];
  const draw = ({ shape, paint, inside = [], part }) => {
    const label = named && part ? ` data-part="${part}"` : "";
    const d = toPathData(shape, edge);
    if (!inside.length) return `<path${label} fill="${paint}" d="${d}"/>`;
    const clip = `${id}-${clips.length + 1}`;
    clips.push(
      `<path id="${clip}-shape" d="${d}"/><clipPath id="${clip}"><use href="#${clip}-shape"/></clipPath>`
    );
    const base = paint ? `<use${label} href="#${clip}-shape" fill="${paint}"/>` : "";
    return `${base}<g${label} clip-path="url(#${clip})">${inside.map(draw).join("")}</g>`;
  };
  const body = layers.map(draw).join("");
  const defs = clips.length ? `<defs>${clips.join("")}</defs>` : "";
  const box = frame(layers, crop);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${box[2]}" height="${box[3]}" viewBox="${box.join(" ")}" fill="none">${defs}${body}</svg>\n`;
}
