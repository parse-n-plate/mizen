import {
  area,
  color,
  cut,
  ellipse,
  fill,
  line,
  lobes,
  oval,
  path,
  place,
  seeded,
  stroke,
} from "./shared.mjs";

const MOUND =
  "M3 101C14 93 25 72 38 54C48 40 57 32 68 34C82 37 91 57 103 74C111 85 121 92 125 100C117 113 91 117 62 117C36 117 11 113 3 101Z";
const SHADE = "M76 28C80 58 96 84 52 122L132 122L132 28Z";
/** Loose foods heap lower and rounder than a cone, with an uneven edge. */
const HEAP =
  "M4 96C8 86 17 84 24 74C31 62 34 50 48 45C56 38 70 38 78 45C90 48 94 60 102 70C108 80 119 84 124 95C122 106 104 111 84 112C62 116 40 114 24 109C12 107 4 104 4 96Z";
const HEAP_SHADE = "M84 34C90 60 92 88 40 118L132 120L132 34Z";
/** Where the pieces sit on a heap: across, down, size, turn. No two rows line up. */
const GRAINS = [
  [52, 56, 1.05, -30],
  [70, 50, 0.9, 25],
  [38, 72, 1, 15],
  [60, 72, 1.15, -55],
  [82, 64, 1, 60],
  [22, 92, 0.9, -15],
  [46, 92, 1.1, 40],
  [71, 90, 0.95, 5],
  [92, 82, 1.1, -35],
  [108, 94, 0.95, 30],
  [58, 106, 0.9, -10],
  [87, 104, 1, 20],
];
/** Nuts, beans, chips and tubes of pasta are drawn big and three at a time, each a different size. */
const THREE = [
  [84, 40, 2.35, 24],
  [38, 58, 2.05, -34],
  [80, 94, 2.6, -8],
];
/** Back to front, so each row overlaps the one behind it. */
const ROWS = [
  [52, 50],
  [76, 51],
  [37, 67],
  [64, 64],
  [91, 68],
  [22, 86],
  [49, 83],
  [77, 84],
  [105, 87],
  [35, 102],
  [63, 103],
  [92, 102],
];

const pieces = {
  round: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    // The small beak and the crease under it tell a chickpea from a ball.
    const outline = path(
      "M-17 1C-18 -9 -10 -16 0 -16C4 -16 7 -18 10 -17C13 -16 13 -13 15 -9C20 2 14 15 1 16C-10 17 -17 10 -17 1Z"
    );
    return [
      fill(at(outline), c.deep, [
        fill(at(outline.map(([px, py]) => [px - 3, py - 2.6])), c.main),
        fill(at(line("M7 -14Q3 -10 4 -5", 2.6, 1.8)), c.deep),
        fill(at(line("M-12 -1Q-12 -7 -7 -10", 3)), c.light),
      ]),
    ];
  },
  bean: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    const outline = path(
      "M-20 2C-21 -10 -11 -15 0 -14C12 -15 21 -9 20 3C19 13 9 15 4 9C1 6 -2 6 -5 9C-10 15 -19 13 -20 2Z"
    );
    return [
      fill(at(outline), c.deep, [
        fill(at(outline.map(([px, py]) => [px - 2.6, py - 2.8])), c.main),
        fill(at(line("M-15 -3Q-13 -9 -6 -10", 3.2)), c.light),
      ]),
    ];
  },
  nut: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    return [
      fill(at(path("M-18 1C-14 -10 2 -14 18 -2C10 11 -10 14 -18 1Z")), c.main, [
        fill(at(path("M-22 5C-4 8 10 4 20 -8L20 20L-20 20Z")), c.shade),
        fill(at(line("M-9 -2Q0 -7 8 -4", 2)), c.light),
      ]),
    ];
  },
  pistachio: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    return [
      fill(at(path("M-17 0C-16 -11 0 -14 17 -5C20 -1 19 3 16 6C0 14 -15 11 -17 0Z")), c.shade),
      fill(at(path("M-12 0C-8 -7 6 -8 17 -3C16 3 -4 8 -12 0Z")), color.green.main, [
        fill(at(line("M-6 -2Q2 -5 9 -3", 2)), color.green.light),
      ]),
      fill(at(path("M-17 0C-16 -12 0 -15 17 -5C6 -7 -6 -5 -17 0Z")), c.light),
      fill(at(path("M-17 0C-6 6 6 5 17 -1C18 8 2 14 -8 11C-14 9 -17 5 -17 0Z")), c.main),
    ];
  },
  chip: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn * 0.5);
    return [
      fill(
        at(path("M-15 8C-13 -3 -6 -7 -4 -14Q-1 -19 2 -14C5 -7 13 -3 15 8C8 14 -8 14 -15 8Z")),
        c.main,
        [
          fill(at(path("M2 -22C3 -6 8 4 -7 16L22 16L22 -22Z")), c.shade),
          fill(at(line("M-9 4Q-8 -1 -5 -4", 2.4)), c.light),
        ]
      ),
    ];
  },
  peanut: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size * 0.98, turn);
    return [
      fill(
        at(path("M-18 0C-18 -10 -6 -11 0 -6C6 -11 18 -10 18 0C18 10 6 11 0 6C-6 11 -18 10 -18 0Z")),
        c.shade,
        [
          fill(
            at(
              path("M-20 -2C-20 -14 -6 -13 0 -9C6 -13 16 -12 16 -3C16 6 6 6 0 2C-6 7 -20 8 -20 -2Z")
            ),
            c.main
          ),
          fill(at(line("M-13 -4Q-11 -8 -7 -8", 2.2)), c.light),
          ...[
            [-9, 1],
            [4, -4],
            [10, 1],
          ].map(([px, py]) => fill(at(ellipse(px, py, 1.5, 1.2)), c.shade)),
        ]
      ),
    ];
  },
  cashew: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    // One fat end and one thin one, with a shallow bend.
    const outline = path(
      "M-18 5C-20 -6 -8 -13 4 -12C14 -11 20 -4 18 2C16 7 10 7 5 4C0 2 -3 5 -6 9C-10 14 -17 12 -18 5Z"
    );
    return [
      fill(at(outline), c.shade, [
        fill(at(outline.map(([px, py]) => [px - 2, py - 2.6])), c.main),
        fill(at(line("M-13 0Q-9 -6 -2 -8", 2.8)), c.light),
      ]),
    ];
  },
  walnut: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    return [
      fill(at(lobes(1, 1, 17, 15, 6, 0.16, 0.3)), c.deep, [
        fill(at(lobes(-1, -1, 17, 15, 6, 0.16, 0.3)), c.main),
        fill(at(line("M-15 1Q0 -4 14 0", 2.6)), c.deep),
        ...["M-7 -10Q-4 -7 -7 -4", "M4 -11Q3 -7 6 -4", "M-6 5Q-3 7 -5 11", "M5 3Q8 6 6 9"].map(
          (d) => fill(at(line(d, 2.2)), c.shade)
        ),
      ]),
    ];
  },
  tube: (x, y, c, turn, size) => {
    const at = (shape) => place(shape, x, y, size, turn);
    return [
      fill(at(path("M-17 -8L13 -8Q17 0 16 8L-15 8Z")), c.main, [
        fill(at(path("M-20 3L22 3L22 12L-20 12Z")), c.shade),
        fill(at(line("M-8 -4L10 -4", 1.8)), c.light),
        fill(at(line("M-7 0L11 0", 1.6)), c.shade),
      ]),
      fill(at(ellipse(-16, 0, 4.4, 8.4, -20)), c.light),
      fill(at(ellipse(-16, 0, 2.6, 5.6, -20)), c.deep),
    ];
  },
  popcorn: (x, y, c, turn) => [
    fill(lobes(x, y, 17, 15.5, 5, 0.22, turn), c.shade, [
      fill(lobes(x - 3, y - 3, 17, 15.5, 5, 0.22, turn), c.light),
    ]),
    oval(x + 1, y + 2, 4.4, 3.4, color.yolk.main),
  ],
};

/** Chunkier pieces are drawn smaller and pushed outward, so they do not run together. */
const apart = (by) =>
  THREE.map(([x, y, size, turn]) => [64 + (x - 64) * 1.22, 64 + (y - 64) * 1.08, size * by, turn]);

/** Each food's own way of being heaped. */
const LAYOUTS = {
  round: apart(0.84),
  bean: apart(0.72),
  nut: THREE,
  pistachio: THREE,
  chip: apart(0.84),
  peanut: THREE,
  cashew: apart(0.8),
  tube: apart(0.92),
  walnut: apart(0.86),
};

const heaped = (c, inside) => [area(HEAP, c.main, [area(HEAP_SHADE, c.shade), ...inside])];

/** What the surface of a heap looks like. */
const surfaces = {
  powder: (c) => [
    ...heaped(c, [
      stroke("M36 82Q44 60 56 54", 7, c.light),
      stroke("M64 78Q76 84 88 76", 5, c.shade),
    ]),
    oval(14, 114, 5, 3.2, c.main),
    oval(112, 113, 3.6, 2.6, c.shade),
  ],
  grain: (c) =>
    heaped(
      c,
      GRAINS.map(([x, y, size, turn]) =>
        fill(ellipse(x, y, 6.6 * size, 3 * size, turn), x + (y - 60) * 0.6 > 88 ? c.deep : c.shade)
      )
    ),
  flake: (c) =>
    heaped(
      c,
      GRAINS.map(([x, y, size, turn]) => [
        fill(ellipse(x, y, 8.4 * size, 6 * size, turn), c.light),
        fill(line(place(path("M-5 0L4 0"), x, y, size, turn), 2.4), c.shade),
      ]).flat()
    ),
  seed: (c) =>
    heaped(
      c,
      GRAINS.map(([x, y, size, turn]) =>
        oval(
          x,
          y,
          6.6 * size,
          5.4 * size,
          c.shade,
          [oval(x - 1.4, y - 1.4, 6 * size, 4.8 * size, c.light)],
          turn
        )
      )
    ),
  mince: (c) =>
    heaped(
      c,
      [
        "M40 62C46 52 56 66 64 54C70 46 80 56 84 50",
        "M26 82C34 70 42 88 52 76C60 66 68 84 78 72C84 64 92 76 98 72",
        "M12 100C20 88 30 106 40 94C48 86 58 104 68 92C76 84 86 102 96 90C102 84 110 96 116 92",
        "M34 112C42 104 52 116 62 108C72 102 82 114 92 106",
      ].flatMap((d, i) => [
        fill(
          line(d, 12).map(([x, y]) => [x + 1.5, y + 3.5]),
          c.deep
        ),
        stroke(d, 11, i % 2 ? c.main : c.light),
      ])
    ),
};

/** A heap of anything: powder, grains, or a few pieces. */
export const pile = {
  colors: { heap: "tan" },
  settings: { form: "powder" },
  choices: { form: [...Object.keys(surfaces), "dried", ...Object.keys(pieces), "stick"] },
  draw({ form, heap: c }) {
    const random = seeded(5);
    if (surfaces[form]) return surfaces[form](c);
    if (form === "dried") {
      const spots = [];
      for (let row = 0, y = 36; y < 120; row++, y += 10.53) {
        for (let x = (row % 2) * 6.75; x < 130; x += 13.5) {
          spots.push([x + random() * 4 - 2, y + random() * 3 - 1.5, random() * 140 - 70]);
        }
      }
      const at = (list, paint) =>
        list.map(([x, y, turn]) => fill(ellipse(x, y, 6.4, 4.4, turn), paint));
      return [
        area(MOUND, c.main, [
          area(SHADE, c.shade),
          ...at(
            spots.filter(([x, y]) => x < 74 + (y - 60) * 0.1),
            c.light
          ),
          cut(path(SHADE), at(spots, c.main)),
        ]),
      ];
    }
    if (form === "stick") {
      const tones = [c.main, c.light, c.shade];
      return [
        [30, 78, 98, 48],
        [20, 60, 84, 86],
        [44, 34, 74, 98],
        [92, 32, 50, 96],
        [112, 62, 36, 84],
        [8, 90, 80, 74],
        [120, 88, 48, 72],
        [16, 106, 92, 96],
        [116, 106, 34, 100],
        [58, 46, 100, 104],
        [40, 58, 30, 108],
      ].map(([x1, y1, x2, y2], i) => stroke(`M${x1} ${y1}L${x2} ${y2}`, 11, tones[i % 3]));
    }
    if (LAYOUTS[form]) {
      return LAYOUTS[form].flatMap(([x, y, size, turn]) => pieces[form](x, y, c, turn, size));
    }
    return ROWS.flatMap(([x, y]) => pieces[form](x, y, c, random() * 70 - 35));
  },
};
