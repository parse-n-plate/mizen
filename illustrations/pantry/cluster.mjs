import { area, ball, color, fill, leaf, line, lobes, oval, stroke } from "./shared.mjs";

const floret = (x, y, r, c, turn) => [
  fill(lobes(x + 1, y + 2, r, r * 0.9, 7, 0.16, turn), c.shade, [
    fill(lobes(x - 3, y - 3, r, r * 0.9, 7, 0.16, turn), c.main),
  ]),
  stroke(
    `M${x - r * 0.45} ${y - r * 0.1}Q${x - r * 0.3} ${y - r * 0.5} ${x + r * 0.05} ${y - r * 0.52}`,
    4.4,
    c.light
  ),
];
const stemmed = (c, stem) => [
  area(
    "M44 62L30 56L38 48L64 58L90 48L98 56L82 72C80 88 82 104 86 116C78 124 50 124 44 116C48 104 48 84 44 62Z",
    stem.light,
    [area("M66 50C70 80 66 104 60 128L100 128L104 50Z", stem.main)]
  ),
  ...floret(64, 24, 22, c, 0.3),
  ...floret(27, 44, 23, c, 1),
  ...floret(101, 44, 23, c, 0.6),
  ...floret(48, 47, 21, c, 0),
  ...floret(82, 48, 21, c, 0.9),
];

/** Fills in behind round pieces, so the background never shows between them. */
const backing = (d, c) => area(d, c.deep);

const kinds = {
  florets: (c) => stemmed(c, color.green),
  head: (c) => [
    ...leaf(48, 112, 84, 46, -52, color.green),
    ...leaf(80, 112, 84, 46, 52, color.green),
    ...[
      [64, 28, 22],
      [36, 44, 22],
      [92, 44, 22],
      [64, 52, 24],
      [40, 72, 21],
      [88, 72, 21],
      [64, 80, 22],
    ].flatMap(([x, y, r], i) => floret(x, y, r, c, i * 0.4)),
    ...leaf(70, 123, 62, 42, 38, color.green),
    ...leaf(66, 124, 66, 44, -34, color.green),
  ],
  grapes: (c) => [
    stroke("M64 28C64 18 68 10 76 5", 6.5, color.brown.main),
    ...leaf(64, 26, 38, 32, -66, color.green),
    backing("M48 38L66 33L82 40L99 56L90 76L78 98L60 107L41 66L27 53Z", c),
    ...[
      [66, 33, 12],
      [82, 40, 13],
      [48, 38, 16],
      [99, 56, 14.5],
      [27, 53, 13.5],
      [70, 55, 17.5],
      [41, 66, 16],
      [90, 76, 15.5],
      [62, 82, 14.5],
      [78, 98, 12.5],
      [60, 107, 15.5],
    ].flatMap(([x, y, r], i) => [
      ball(x, y, r, { ...c, shade: c.deep }),
      ...(i % 3 === 1 ? [oval(x - r * 0.4, y - r * 0.4, 4, 3, c.light)] : []),
    ]),
  ],
  raspberry: (c) => [
    stroke("M64 34C64 20 66 12 70 6", 6, color.green.main),
    ...[-74, -34, 34, 74].flatMap((turn) => leaf(64, 33, 33, 18, turn, color.green)),
    backing("M42 42L68 38L92 46L101 68L90 86L76 103L65 115L54 101L40 81L28 62Z", c),
    ...[
      [42, 42, 14],
      [68, 38, 13],
      [92, 46, 15],
      [28, 62, 12.5],
      [55, 60, 15.5],
      [80, 64, 13.5],
      [101, 68, 10.5],
      [40, 81, 14.5],
      [66, 82, 14],
      [90, 86, 12.5],
      [54, 101, 12.5],
      [76, 103, 13.5],
      [65, 115, 10.5],
    ].flatMap(([x, y, r], i) => [
      ball(x, y, r, { ...c, shade: c.deep }),
      ...(i % 4 === 0 ? [oval(x - r * 0.4, y - r * 0.4, 3.6, 2.8, c.light)] : []),
    ]),
  ],
  berries: (c) =>
    [
      [64, 38, 29],
      [35, 82, 31],
      [92, 84, 30],
    ].flatMap(([x, y, r], i) => {
      const [cx, cy] = [x + [4, -4, 5][i], y - r * 0.36];
      return [
        ball(x, y, r, { main: c.main, shade: c.deep }),
        stroke(
          `M${x - r * 0.68} ${y + r * 0.2}Q${x - r * 0.72} ${y - r * 0.2} ${x - r * 0.5} ${y - r * 0.45}`,
          4.6,
          c.light
        ),
        fill(lobes(cx, cy, 11.5, 8.6, 5, 0.3), c.dark),
        oval(cx, cy + 0.5, 5, 3.4, c.main),
      ];
    }),
  olives: (c) =>
    [
      [66, 36, 27, -24],
      [36, 84, 30, 20],
      [92, 86, 29, -14],
    ].flatMap(([x, y, r, turn]) => [
      oval(x, y, r, r * 0.84, c.shade, [oval(x - 5, y - 5, r, r * 0.84, c.main, [], turn)], turn),
      oval(x + r * 0.42, y - r * 0.12, 7, 6.4, c.deep, [], turn),
      oval(
        x + r * 0.42,
        y - r * 0.12,
        4.6,
        4.2,
        c === color.green ? color.red.main : c.dark,
        [],
        turn
      ),
      stroke(
        `M${x - r * 0.66} ${y + 1}Q${x - r * 0.66} ${y - r * 0.4} ${x - r * 0.3} ${y - r * 0.52}`,
        4.6,
        c.light
      ),
    ]),
  cherries: (c) => [
    fill(line("M32 76C36 50 56 30 82 21", 5.4), color.green.main),
    fill(line("M92 80C96 56 93 36 82 21", 5.4), color.green.shade),
    ...leaf(83, 23, 45, 25, -64, color.green),
    ...[
      [31, 88, 23],
      [90, 94, 32],
    ].flatMap(([x, y, r]) => [
      ball(x, y, r, c),
      stroke(
        `M${x - r * 0.6} ${y + 2}Q${x - r * 0.6} ${y - r * 0.35} ${x - r * 0.3} ${y - r * 0.54}`,
        5,
        c.light
      ),
    ]),
  ],
};

/** Many small round pieces, most of them on one stem. */
export const cluster = {
  colors: { pieces: "forest" },
  settings: { form: "florets" },
  choices: { form: Object.keys(kinds) },
  draw: ({ form, pieces }) => kinds[form](pieces),
};
