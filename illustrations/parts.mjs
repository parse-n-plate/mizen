import { ellipse, line, path, place } from "./geometry.mjs";
import { fill } from "./layers.mjs";
import { color } from "./palette.mjs";

/* ------------------------------------------------------------- vessels --- */

/**
 * A vessel returns the layers behind the food, the layers in front of it, the
 * `surface` food sits on, and the `opening` food may not cross. Food is placed
 * relative to the surface, so any food form can go in any vessel.
 */
const openingAbove = ({ cx, cy, rx, ry }) => {
  const k = 0.5523;
  return path(
    // Above the back rim there is nothing to hide behind, so tools can lean out.
    `M-20 -20L148 -20L148 ${cy - ry}L${cx + rx} ${cy - ry}L${cx + rx} ${cy}` +
      `C${cx + rx} ${cy + ry * k} ${cx + rx * k} ${cy + ry} ${cx} ${cy + ry}` +
      `C${cx - rx * k} ${cy + ry} ${cx - rx} ${cy + ry * k} ${cx - rx} ${cy}L${cx - rx} ${cy - ry}L-20 ${cy - ry}Z`
  );
};

/** Stretches the part of a vessel below its rim. */
const deepen = (rim, depth) => (y) => rim + (y - rim) * depth;

export const vessels = {
  bowl: (c = color.blue, depth = 1) => {
    const down = deepen(50, depth);
    const inner = { cx: 64, cy: 50, rx: 47, ry: 18.5 };
    return {
      back: [
        fill(
          path(
            `M9 50C9 ${down(88)} 32 ${down(116)} 64 ${down(116)}C96 ${down(116)} 119 ${down(88)} 119 50Z`
          ),
          c.main,
          [
            fill(
              path(
                `M122 44C118 ${down(76)} 104 ${down(98)} 66 ${down(119)}L130 ${down(130)}L130 44Z`
              ),
              c.shade
            ),
          ]
        ),
        fill(ellipse(64, 50, 55, 24), c.light),
        fill(ellipse(inner.cx, inner.cy, inner.rx, inner.ry), c.deep),
      ],
      surface: { cx: 64, cy: 54, rx: 43, ry: 14.5 },
      opening: openingAbove(inner),
    };
  },
  shallowBowl: (c = color.blue, depth = 1) => {
    const down = deepen(56, depth);
    const inner = { cx: 64, cy: 52.5, rx: 51, ry: 26 };
    return {
      back: [
        fill(
          path(
            `M3 54C4 ${down(84)} 24 ${down(108)} 64 ${down(108)}C104 ${down(108)} 124 ${down(84)} 125 54Z`
          ),
          c.main,
          [
            fill(
              path(`M126 58C116 ${down(92)} 88 ${down(100)} 52 ${down(110)}L130 ${down(116)}Z`),
              c.shade
            ),
          ]
        ),
        fill(ellipse(64, 54, 61, 32), c.light),
        fill(ellipse(inner.cx, inner.cy, inner.rx, inner.ry), c.deep),
      ],
      surface: { cx: 64, cy: 56, rx: 48.5, ry: 21.5 },
      opening: openingAbove(inner),
    };
  },
  steamer: (c = color.orange, depth = 1) => {
    const down = deepen(48, depth);
    const inner = { cx: 64, cy: 42, rx: 51, ry: 21.5 };
    const seam = (y) => `M0 ${down(y)}C8 ${down(y + 34)} 120 ${down(y + 34)} 128 ${down(y)}`;
    return {
      back: [
        fill(
          path(`M3 44L3 ${down(84)}C6 ${down(121)} 122 ${down(121)} 125 ${down(84)}L125 44Z`),
          c.main,
          [
            fill(
              path(
                `M118 50C116 ${down(84)} 108 ${down(98)} 84 ${down(124)}L130 ${down(124)}L130 40Z`
              ),
              c.shade
            ),
            fill(line(seam(56), 3.6), c.deep),
            fill(line(seam(72), 3.6), c.deep),
            ...[78, 94, 107].map((y) => fill(line(`M58 ${down(y)}L68 ${down(y)}`, 5.5), c.deep)),
          ]
        ),
        fill(ellipse(64, 44, 61, 28), c.light),
        fill(ellipse(inner.cx, inner.cy, inner.rx, inner.ry), color.brown.main),
      ],
      surface: { cx: 64, cy: 45, rx: 46, ry: 17 },
      opening: openingAbove(inner),
    };
  },
  plate: (c = color.cream, depth = 1) => ({
    back: [
      fill(ellipse(64, 72 + 6 * depth, 60, 31), c.shade),
      fill(ellipse(64, 72, 60, 31), c.light),
      fill(ellipse(64, 72, 47, 22), c.shade, [fill(ellipse(64, 75, 46, 21), c.main)]),
    ],
    surface: { cx: 64, cy: 69, rx: 40, ry: 17 },
  }),
  skillet: (c = color.blue, depth = 1) => {
    const inner = { cx: 55, cy: 71, rx: 44.5, ry: 33 };
    return {
      back: [
        fill(line("M90 42L117 13", 17), c.main),
        fill(ellipse(55, 74 + 10 * depth, 53, 41), c.shade),
        fill(ellipse(55, 74, 53, 42), c.main),
        fill(ellipse(inner.cx, inner.cy, inner.rx, inner.ry), c.deep),
      ],
      surface: { cx: 55, cy: 79, rx: 40, ry: 24.5 },
      opening: openingAbove(inner),
    };
  },
  saucepan: (c = color.blue, depth = 1) => {
    const down = deepen(43, depth);
    const inner = { cx: 48, cy: 44, rx: 37.5, ry: 15 };
    return {
      back: [
        fill(line("M88 42L118 23", 14.5), c.dark),
        fill(
          path(
            `M3 43C3 ${down(62)} 4 ${down(76)} 9 ${down(88)}C15 ${down(103)} 30 ${down(110)} 48 ${down(110)}C67 ${down(110)} 82 ${down(103)} 87 ${down(88)}C92 ${down(76)} 93 ${down(62)} 93 43Z`
          ),
          c.main,
          [
            fill(
              path(
                `M95 45C85 ${down(52)} 82 ${down(60)} 80 ${down(70)}C76 ${down(88)} 62 ${down(99)} 34 ${down(101)}C24 ${down(102)} 18 ${down(104)} 14 ${down(116)}L100 ${down(116)}Z`
              ),
              c.shade
            ),
          ]
        ),
        fill(ellipse(48, 43, 45.5, 21), c.main),
        fill(ellipse(inner.cx, inner.cy, inner.rx, inner.ry), c.dark),
      ],
      surface: { cx: 48, cy: 47, rx: 34.5, ry: 11.5 },
      opening: openingAbove(inner),
    };
  },
};

/* ---------------------------------------------------------- food forms --- */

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

export const foods = {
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
    const leaf = path(
      "M-15 5C-19 -3 -11 -8 -9 -11C-6 -17 2 -16 5 -12C12 -14 18 -7 14 -1C18 6 9 12 3 9C-3 14 -13 12 -15 5Z"
    );
    const rib = line("M-9 5Q0 0 8 -7", 2.4, 1.4);
    const k = s.rx / 43;
    return [
      fill(heap(s, height * 0.55), c.shade),
      ...[
        [-0.62, -0.55, 1, -20, c.main],
        [0.6, -0.6, 1, 30, c.shade],
        [-0.02, -1.15, 1.1, 0, c.light],
        [-0.42, 0.25, 0.95, 25, c.light],
        [0.42, 0.2, 1, -25, c.main],
      ].flatMap(([u, v, size, turn, paint]) => [
        fill(place(leaf, ...on(s, u, v), size * k, turn), paint, [
          fill(place(rib, ...on(s, u, v), size * k, turn), paint === c.light ? c.main : c.deep),
        ]),
      ]),
    ];
  },
};

/* ----------------------------------------------------------- accents ----- */

/** One mushroom for dishes and for the whole ingredient, which adds shade. */
const mushroom = (at, shaded = false) => [
  fill(
    at(
      path(
        "M-3.500 0C-3.500 4 -4 6 -3.600 8.500C-2 10.800 2 10.800 3.600 8.500C4 6 3.500 4 3.500 0Z"
      )
    ),
    color.cream.light,
    shaded ? [fill(at(path("M1.200 0C2 4 2 8 0.500 12L6 12L6 0Z")), color.cream.shade)] : []
  ),
  fill(at(path("M-11 2C-11 -7 -5 -10 0 -10C5 -10 11 -7 11 2C6 4 -6 4 -11 2Z")), color.brown.light, [
    ...(shaded ? [fill(at(path("M5 -11C9 -6 9 -1 6 5L13 5L13 -11Z")), color.brown.main)] : []),
    fill(at(path("M-7 1.500C-5 -4 5 -4 7 1.500C3 3 -3 3 -7 1.500Z")), color.butter.light),
  ]),
];

/** Small details drawn around 0,0 and placed on a food surface. */
const accentShapes = {
  tomato: (at) => [
    fill(at(ellipse(0, 0, 8)), color.red.main, [
      fill(at(line("M6 0Q5 5 0 6", 2.6)), color.red.shade),
    ]),
  ],
  herb: (at) => [
    fill(at(path("M-9 1C-6 -6 3 -7 9 -2C5 5 -4 7 -9 1Z")), color.green.main, [
      fill(at(path("M-9 1Q0 0 9 -2C5 5 -4 7 -9 1Z")), color.green.shade),
    ]),
  ],
  mushroom: (at) => mushroom(at),
  chickpea: (at) => [
    fill(at(ellipse(0, 0, 5.6, 5.2)), color.butter.main, [
      fill(at(line("M4 0Q3 3.500 0 4", 1.8)), color.butter.deep),
    ]),
  ],
  chunk: (at) => [
    fill(at(path("M-7 -4L3 -7L8 -1L6 6L-4 7L-8 2Z")), color.orange.main, [
      fill(at(path("M3 -7L8 -1L6 6L1 7L2 0Z")), color.orange.shade),
    ]),
  ],
  meatball: (at) => [
    fill(at(ellipse(0, 0, 10, 9.5)), color.brown.main, [
      fill(at(line("M8 0Q7 6 1 7.500", 2.8)), color.brown.shade),
      fill(at(ellipse(-3, -3, 2, 1.5)), color.brown.light),
    ]),
  ],
  egg: (at) => [
    fill(at(ellipse(0, 0, 13, 9.5, -14)), color.cream.light),
    fill(at(ellipse(0.5, 0.5, 6.8, 5.6, -14)), color.yolk.main, [
      fill(at(line("M5 1Q4 4.500 0 5", 2)), color.yolk.shade),
    ]),
  ],
  friedEgg: (at) => [
    fill(
      at(path("M-17 2C-20 -7 -9 -12 -3 -10C3 -15 16 -11 16 -3C21 4 12 11 5 9C-1 14 -15 11 -17 2Z")),
      color.cream.light
    ),
    fill(at(ellipse(-1, -1, 7.5, 6.5)), color.yolk.main, [
      fill(at(line("M5 0Q4 4 -1 4.500", 2.2)), color.yolk.shade),
    ]),
  ],
  scallion: (at) => [
    fill(at(ellipse(0, 0, 4.4, 3.6)), color.green.light),
    fill(at(ellipse(0, 0, 1.9, 1.5)), color.green.deep),
  ],
  basil: (at) => [
    fill(at(path("M-12 3C-13 -8 0 -18 13 -18C14 -8 5 1 -12 3Z")), color.forest.light, [
      fill(at(path("M-12 3Q2 -6 13 -18C14 -8 5 1 -12 3Z")), color.forest.main),
    ]),
    fill(at(path("M-12 3C-2 -7 13 -6 21 2C13 9 -4 9 -12 3Z")), color.forest.light, [
      fill(at(path("M-12 3Q4 3 21 2C13 9 -4 9 -12 3Z")), color.forest.main),
    ]),
  ],
  sauce: (at) => [
    fill(
      at(
        path(
          "M-37 2C-36 -6 -28 -8 -24 -12C-20 -18 -8 -18 -4 -13C4 -14 14 -10 20 -8C32 -8 39 0 38 6C37 14 26 17 18 16C8 15 2 16 -8 15C-16 13 -20 14 -21 20C-22 26 -27 25 -27 18C-27 12 -36 10 -37 2Z"
        )
      ),
      color.red.main,
      [
        fill(at(path("M-40 6C-20 12 16 12 40 2L40 30L-40 30Z")), color.red.shade),
        ...[
          [-19, -5, 40],
          [-4, 3, 0],
          [9, 5, 20],
          [24, 0, -30],
        ].map(([x, y, turn]) => fill(at(ellipse(x, y, 3.6, 2.6, turn)), color.butter.main)),
      ]
    ),
  ],
  cucumber: (at) => [
    fill(at(path("M-19 -4L-16 10C-10 18 10 18 16 10L19 -4Z")), color.butter.main, [
      ...[-10, -2, 7].map((x) => fill(at(line(`M${x} 6L${x * 0.9} 16`, 2)), color.green.light)),
    ]),
    fill(at(ellipse(0, -4, 19, 11)), color.butter.light),
    fill(at(ellipse(0, -4, 11.5, 6.4)), color.green.light),
    fill(at(ellipse(0.5, -4, 5.5, 2.6)), color.butter.light),
  ],
  tomatoWedge: (at) => [
    fill(
      at(path("M-18 17C-20 -6 -6 -20 14 -18C22 -10 24 6 18 18C6 22 -8 22 -18 17Z")),
      color.red.shade,
      [
        fill(at(path("M-11 22C-14 -2 0 -16 18 -16L30 26Z")), color.red.main),
        ...["M-2 14Q-3 4 4 -4", "M7 15Q6 7 12 1"].map((d) =>
          fill(at(line(d, 3.6)), color.orange.main)
        ),
      ]
    ),
  ],
  olive: (at) => [
    fill(at(ellipse(0, 0, 11, 9.5)), color.charcoal.main, [
      fill(at(ellipse(-1.5, -1.5, 10.5, 8.5)), color.charcoal.light),
    ]),
    fill(at(ellipse(-0.5, -1, 4, 3.4)), color.charcoal.deep),
  ],
  rice: (at) => [
    fill(
      at(
        path("M-18 6C-20 -4 -12 -8 -8 -12C0 -16 10 -12 13 -6C20 -2 20 8 14 12C4 17 -14 15 -18 6Z")
      ),
      color.cream.light,
      [
        fill(at(path("M-20 6C-6 10 10 6 18 -6L26 20L-20 20Z")), color.cream.shade),
        ...[
          [-8, -4, 30],
          [2, -8, -30],
          [5, 1, 20],
          [-5, 6, -10],
        ].map(([x, y, turn]) => fill(at(ellipse(x, y, 2.8, 1.4, turn)), color.cream.deep)),
      ]
    ),
  ],
  cubes: (at) =>
    [
      [-13, -6, 8],
      [3, -9, -10],
      [16, -3, 14],
      [-5, 5, -6],
      [10, 9, 10],
    ].flatMap(([x, y, turn]) => {
      const cube = (d) => at(place(path(d), x, y, 1, turn));
      return [
        fill(cube("M-8 -5L6 -7L9 5L-5 8Z"), color.red.main, [
          fill(cube("M-9 3L10 0L10 12L-9 12Z"), color.red.shade),
        ]),
        fill(cube("M-3 -4L2 -4L2 -1L-3 0Z"), color.orange.light),
      ];
    }),
  mango: (at) =>
    [
      [-12, -3, -8],
      [3, -7, 10],
      [12, 4, -4],
    ].flatMap(([x, y, turn]) => {
      const cube = (d) => at(place(path(d), x, y, 1, turn));
      return [
        fill(cube("M-10 -5L4 -9L11 -2L10 7L-4 10L-11 4Z"), color.yolk.main, [
          fill(cube("M-10 -5L4 -9L11 -2L-3 2Z"), color.lemon.main),
        ]),
      ];
    }),
  strips: (at) =>
    ["butter", "orange", "butter", "orange", "butter", "orange"].map((tone, i) => {
      const x = -20 + i * 8;
      return fill(
        at(line(`M${x * 0.55} -10Q${x * 1.15} -3 ${x} 11`, 7.5)),
        tone === "butter" ? color.butter.light : color.orange.main
      );
    }),
  dumpling: (at) => [
    fill(
      at(path("M-20 8C-21 -6 -12 -17 1 -18C14 -17 21 -6 20 8C14 16 -14 16 -20 8Z")),
      color.shell.main,
      [
        fill(at(path("M-22 8C-4 12 14 6 17 -14L30 -14L30 22L-22 22Z")), color.shell.shade),
        ...["M0 -17Q-6 -12 -8 -6", "M1 -17Q2 -11 1 -5", "M2 -17Q9 -12 10 -7"].map((d) =>
          fill(at(line(d, 2.4)), color.shell.deep)
        ),
      ]
    ),
  ],
  onion: (at) => [fill(at(line("M-8 3Q0 -8 8 3", 3.2)), color.purple.main)],
  cream: (at) => [
    fill(at(path("M-13 0C-11 -6 0 -7 9 -4C15 -1 11 5 4 4C-2 7 -14 6 -13 0Z")), color.butter.light),
  ],
};

export const accents = Object.keys(accentShapes);

/** `[name, across, front-to-back, size, turn]` on a surface. */
export const accent = (s, [name, u, v, size = 1, turn = 0]) => {
  if (!accentShapes[name]) throw new Error(`Unknown accent "${name}"`);
  return accentShapes[name]((shape) => place(shape, ...on(s, u, v), size, turn));
};

/* ------------------------------------------------------- custom art ------ */

/** Drawings that do not fit the dish, tool or ingredient builders. */
export const custom = {
  mushroom: () => mushroom((shape) => place(shape, 64, 63.5, 5.5), true),
};
