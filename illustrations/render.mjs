import { toPathData } from "./geometry.mjs";

/** One illustration as a standalone SVG file. */
export function renderSvg({ id, layers, dish }) {
  const clips = [];
  const draw = ({ shape, paint, inside = [] }) => {
    const d = toPathData(shape, dish?.edge);
    if (!inside.length) return `<path fill="${paint}" d="${d}"/>`;
    const clip = `${id}-${clips.length + 1}`;
    clips.push(
      `<path id="${clip}-shape" d="${d}"/><clipPath id="${clip}"><use href="#${clip}-shape"/></clipPath>`
    );
    const base = paint ? `<use href="#${clip}-shape" fill="${paint}"/>` : "";
    return `${base}<g clip-path="url(#${clip})">${inside.map(draw).join("")}</g>`;
  };
  const body = layers.map(draw).join("");
  const defs = clips.length ? `<defs>${clips.join("")}</defs>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" fill="none">${defs}${body}</svg>\n`;
}
