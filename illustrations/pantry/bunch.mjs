import { area, color, fill, line, lobes, oval, path, place, stroke } from "./shared.mjs";

const tie = (c, y = 86, w = 17) => [
  fill(line(`M${64 - w} ${y}Q64 ${y + 6} ${64 + w} ${y - 1}`, 9), c.main),
  stroke(`M${64 + w * 0.5} ${y + 2}L${64 + w * 0.95} ${y}`, 8, c.shade),
];
/** Greens and pasta held in a bundle. Single leaves are in leaves.mjs. */
const kinds = {
  spears: (c) =>
    [
      [36, 28, 47, c.light, c.main, [62, 84, 104]],
      [93, 24, 82, c.main, c.shade, [58, 80, 101]],
      [65, 12, 64, c.light, c.main, [48, 70, 94]],
    ].flatMap(([x, y, foot, lit, shaded, scales]) => {
      const lean = (at) => x + (foot - x) * ((at - y) / 104);
      return [
        fill(line(`M${x} ${y + 18}L${foot} 120`, 18, 16), lit, [
          area(`M${x + 4} 0L${foot + 3} 130L${foot + 30} 130L${x + 30} 0Z`, shaded),
          ...scales.map((at, i) => {
            const cx = lean(at) + (i % 2 ? 3 : -3);
            return area(
              `M${cx - 5} ${at + 5}Q${cx - 5} ${at - 3} ${cx + 1} ${at - 8}Q${cx + 6} ${at - 2} ${cx + 5} ${at + 5}Q${cx} ${at + 8} ${cx - 5} ${at + 5}Z`,
              c.deep
            );
          }),
        ]),
        area(
          `M${x} ${y - 8}C${x + 11} ${y + 4} ${x + 15} ${y + 22} ${x + 9} ${y + 34}C${x + 3} ${y + 39} ${x - 4} ${y + 39} ${x - 9} ${y + 33}C${x - 14} ${y + 20} ${x - 11} ${y + 4} ${x} ${y - 8}Z`,
          color.forest.light,
          [
            area(
              `M${x + 2} ${y - 10}C${x + 5} ${y + 10} ${x + 3} ${y + 24} ${x} ${y + 42}L${x + 26} ${y + 42}L${x + 26} ${y - 10}Z`,
              color.forest.main
            ),
          ]
        ),
      ];
    }),
  onions: (c) => [
    ...[
      ["M56 84C54 56 40 34 22 20", c.main],
      ["M73 84C76 56 88 36 106 26", c.shade],
      ["M64 88C62 56 64 30 68 6", c.light],
    ].flatMap(([d, paint], i) => [
      fill(line(d, 17, 11), paint, [stroke(d, 3.4, [c.light, c.main, c.main][i], 2)]),
    ]),
    ...[
      [48, 106],
      [81, 107],
      [64, 110],
    ].flatMap(([x, y]) => [
      area(
        `M${64 + (x - 64) * 0.55 - 8} 78C${x - 9} 92 ${x - 13} 102 ${x - 11} ${y}C${x - 7} ${y + 9} ${x + 7} ${y + 9} ${x + 11} ${y}C${x + 13} 102 ${x + 8} 92 ${64 + (x - 64) * 0.55 + 8} 78Z`,
        color.cream.light,
        [area(`M${x + 3} 70L${x} 130L${x + 24} 130L${x + 24} 70Z`, color.cream.shade)]
      ),
    ]),
  ],
  stalks: (c) => [
    ...[
      [36, 30, 19, 0.4],
      [94, 32, 18, 1],
      [64, 20, 23, 0],
    ].flatMap(([x, y, r, turn]) => [
      fill(lobes(x, y, r, r * 0.86, 5, 0.18, turn), color.forest.main, [
        oval(x - 5, y - 5, r * 0.74, r * 0.56, color.forest.light),
      ]),
    ]),
    ...[
      ["M40 42C44 64 48 88 51 110", 24, c.main, c.light],
      ["M90 44C85 66 81 88 78 110", 24, c.shade, c.main],
      ["M65 34C64 62 64 88 64 112", 27, c.light, c.main],
    ].map(([d, w, paint, groove]) => fill(line(d, w, w + 2), paint, [stroke(d, 4, groove)])),
  ],
  bulb: (c) => {
    const spoon = (x, y, turn, size, paint) => {
      const at = (shape) => place(shape, x, y, size, turn);
      return fill(at(lobes(0, -34, 27, 33, 5, 0.08, 0.6)), paint.main, [
        fill(at(path("M2 10L2 -80L50 -80L50 10Z")), paint.shade),
        fill(at(line("M0 6L0 -44", 6, 3)), color.cream.light),
      ]);
    };
    return [
      spoon(44, 70, -40, 0.86, c),
      spoon(84, 70, 42, 0.8, c),
      spoon(64, 66, -3, 1.05, c),
      area(
        "M38 60C46 76 38 92 34 104C33 119 46 125 64 125C82 125 95 118 93 103C89 92 82 76 90 60L64 72Z",
        color.cream.light,
        [
          area("M80 50C80 84 76 104 56 128L110 128L110 50Z", color.cream.shade),
          stroke("M53 78C54 92 52 104 50 114", 4, color.cream.shade),
        ]
      ),
    ];
  },
  pasta: (c) =>
    [-26, 24, -19, 18, -13, 12, -7, 7, -2, 2].map((dx, i) =>
      stroke(
        `M${64 + dx * 1.35} ${6 + ((i * 7) % 11)}L${64 + dx * 0.55} 88L${64 + dx * 0.95} ${120 + ((i * 5) % 6)}`,
        7.5,
        [c.shade, c.main, c.light][i % 3]
      )
    ),
};

const BANDS = { spears: 24, onions: 15, pasta: 15 };

/** Stems held together with a band, with the leaves or tips on top. */
export const bunch = {
  colors: { top: "green", band: "red" },
  settings: { form: "spears", tied: true },
  choices: { form: Object.keys(kinds) },
  uses: (key, { form, tied }) =>
    ({ tied: form in BANDS, band: tied && form in BANDS })[key] ?? true,
  draw: ({ form, top, band, tied }) => [
    ...kinds[form](top),
    ...(tied && form in BANDS ? tie(band, form === "spears" ? 95 : 82, BANDS[form]) : []),
  ],
};
