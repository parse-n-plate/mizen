import { ellipse, line, path, place } from "./geometry.mjs";
import { fill } from "./layers.mjs";
import { color } from "./palette.mjs";
import { lettuce } from "./toppings.mjs";

const on = (s, u, v) => [s.cx + u * s.rx, s.cy + v * s.ry];

/** Path data written in surface units: -1 to 1 across, -1 to 1 front to back. */
const onSurface = (s, d) => {
  let isX = true;
  return d.replace(/-?\d*\.?\d+/g, (n) => {
    const value = isX ? s.cx + n * s.rx : s.cy + n * s.ry;
    isX = !isX;
    return value.toFixed(2);
  });
};

/** A heap that rises `height` grid units above the back of the surface. */
const heap = (s, height) => {
  const top = s.cy - s.ry * 0.5 - height;
  return path(
    `M${s.cx - s.rx} ${s.cy + s.ry * 0.2}` +
      `C${s.cx - s.rx} ${top + height * 0.35} ${s.cx - s.rx * 0.55} ${top} ${s.cx} ${top}` +
      `C${s.cx + s.rx * 0.55} ${top} ${s.cx + s.rx} ${top + height * 0.35} ${s.cx + s.rx} ${s.cy + s.ry * 0.2}` +
      `C${s.cx + s.rx * 0.9} ${s.cy + s.ry * 1.15} ${s.cx - s.rx * 0.9} ${s.cy + s.ry * 1.15} ${s.cx - s.rx} ${s.cy + s.ry * 0.2}Z`
  );
};

/** What fills a vessel. Each form fits itself to the surface it is given. */
export const fillings = {
  /** Soup, sauce or stew: a flat pool with a few soft patches. */
  liquid: (
    s,
    c,
    patches = [
      [-0.55, 0.2],
      [0.1, 0.55],
      [0.5, -0.35],
    ]
  ) => [
    fill(
      ellipse(s.cx, s.cy, s.rx, s.ry),
      c.main,
      patches.map(([u, v, paint = c.shade, size = 1]) =>
        fill(ellipse(...on(s, u, v), s.rx * 0.18 * size, s.ry * 0.28 * size), paint)
      )
    ),
  ],
  noodles: (s, c = color.yolk, height = 14) => [
    fill(heap(s, height), c.light, [
      ...[
        "M-0.95 0.3C-0.8 -1.5 0.1 -1.9 0.5 -1",
        "M-0.7 0.75C-0.6 -0.9 0.3 -1.3 0.55 -0.2",
        "M-0.35 1C-0.45 -0.2 0.2 -0.5 0.25 0.2",
        "M0.95 0.3C0.95 -0.9 0.75 -1.4 0.3 -1.9",
        "M0.7 0.8C0.95 0 0.8 -0.6 0.6 -0.9",
        "M-0.1 0.95C0.3 1 0.55 0.6 0.55 0.1",
      ].map((d) => fill(line(onSurface(s, d), 3.4), c.shade)),
    ]),
  ],
  rice: (s, c = color.cream, height = 18) => [
    fill(heap(s, height), c.light, [
      fill(path(onSurface(s, "M1.1 -2.6C1 -0.6 0.7 0.5 0.1 1.3L1.3 1.6Z")), c.main),
      ...[
        [-0.62, -0.35, 30],
        [-0.32, -1.15, -35],
        [0.02, -0.4, 15],
        [0.38, -1.2, 40],
        [-0.38, 0.35, -20],
        [0.42, 0.1, -40],
        [0.72, -0.45, 20],
        [0.08, 0.65, 30],
      ].map(([u, v, turn]) => fill(ellipse(...on(s, u, v), 3.4, 1.6, turn), c.deep)),
    ]),
  ],
  salad: (s, c = color.green, height = 15) => {
    const k = s.rx / 43;
    return [
      fill(heap(s, height * 0.55), c.shade),
      ...[
        [-0.62, -0.55, 1, -20, c.main],
        [0.6, -0.6, 1, 30, c.shade],
        [-0.02, -1.15, 1.1, 0, c.light],
        [-0.42, 0.25, 0.95, 25, c.light],
        [0.42, 0.2, 1, -25, c.main],
      ].flatMap(([u, v, size, turn, paint]) =>
        lettuce(
          (shape) => place(shape, ...on(s, u, v), size * k, turn),
          paint,
          paint === c.light ? c.main : c.deep
        )
      ),
    ];
  },
};
