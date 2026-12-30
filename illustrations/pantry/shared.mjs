import { ellipse, line, path, place } from "../geometry.mjs";
import { cut, fill } from "../layers.mjs";
import { color } from "../palette.mjs";
import { drawTopping } from "../toppings.mjs";

export { color, cut, ellipse, fill, line, path, place };

export const area = (d, paint, inside) => fill(path(d), paint, inside);
export const stroke = (d, width, paint, end) => fill(line(d, width, end), paint);
export const oval = (x, y, rx, ry, paint, inside, turn = 4) =>
  fill(ellipse(x, y, rx, ry, turn), paint, inside);

/** The right half of an outline, from the top down to the middle of the base, and its mirror. */
export const sym = (d, cx = 64) => {
  const right = path(d);
  return [...right, ...right.map(([x, y]) => [2 * cx - x, y]).reverse()];
};

/** A polygon with rounded corners. `r` can be one radius or one for each corner. */
export const soft = (points, r = 5) => {
  const n = points.length;
  return points.flatMap((p, i) => {
    const toward = (q) => {
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const reach = Math.min(Array.isArray(r) ? r[i] : r, length / 2) / length;
      return [p[0] + (q[0] - p[0]) * reach, p[1] + (q[1] - p[1]) * reach];
    };
    const [a, b] = [toward(points[(i + n - 1) % n]), toward(points[(i + 1) % n])];
    return Array.from({ length: 6 }, (_, k) => {
      const t = k / 5;
      return [0, 1].map((c) => (1 - t) ** 2 * a[c] + 2 * t * (1 - t) * p[c] + t * t * b[c]);
    });
  });
};

export const rect = (x, y, w, h, r) =>
  soft(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    r
  );

/** A round outline with bumps, for florets, herbs and popcorn. */
export const lobes = (x, y, rx, ry, count, depth = 0.12, turn = 0) =>
  Array.from({ length: count * 9 }, (_, i) => {
    const a = (i / (count * 9)) * Math.PI * 2;
    const bump = 1 - depth + depth * 1.6 * Math.abs(Math.sin((a * count) / 2 + turn));
    return [x + Math.cos(a) * rx * bump, y + Math.sin(a) * ry * bump];
  });

/** A leaf from its base, pointing up before it is turned. */
export const leaf = (x, y, length, width, turn, c, rib = c.light) => {
  const at = (shape) => place(shape, x, y, 1, turn);
  const [w, l] = [width / 2, length];
  return [
    fill(
      at(
        path(
          `M0 0C${-w * 1.3} ${-l * 0.25} ${-w * 1.2} ${-l * 0.75} 0 ${-l}C${w * 1.2} ${-l * 0.75} ${w * 1.3} ${-l * 0.25} 0 0Z`
        )
      ),
      c.main,
      [
        fill(at(path(`M0 6L0 ${-l - 4}L${w * 2} ${-l}L${w * 2} 6Z`)), c.shade),
        fill(at(line(`M0 4L0 ${-l * 0.72}`, 3, 1.6)), rib),
      ]
    ),
  ];
};

/** One round piece, lit from the upper left. */
export const ball = (x, y, r, c, ry = r * 0.94) =>
  oval(x, y, r, ry, c.shade, [oval(x - r * 0.2, y - ry * 0.2, r * 0.98, ry * 0.98, c.main)]);

export const topping = (name, x, y, size = 1, turn = 0, tone) =>
  drawTopping(name, (shape) => place(shape, x, y, size, turn), tone);

/** The same numbers every time, so a drawing never changes on its own. */
export const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
