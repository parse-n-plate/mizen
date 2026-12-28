import { ellipse, line, path, place } from "./geometry.mjs";
import { color } from "./palette.mjs";

/** A filled shape. Anything in `inside` is cut to the shape's own edge. */
export const fill = (shape, paint, inside = []) => ({ shape, paint, inside });

/** Layers cut to an area that is not itself drawn. */
export const cut = (shape, inside) => ({ shape, inside });

/** The curved dark mark on the lower right of round things. */
const mark = (cx, cy, r, paint, width = r * 0.24) =>
  fill(
    line(
      `M${cx + r * 0.94} ${cy - r * 0.05}Q${cx + r * 0.84} ${cy + r * 0.62} ${cx + r * 0.2} ${cy + r * 0.86}`,
      width
    ),
    paint
  );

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
            `M3 43C3 ${down(62)} 3 ${down(76)} 7 ${down(90)}C11 ${down(105)} 26 ${down(109)} 48 ${down(109)}C70 ${down(109)} 84 ${down(105)} 88 ${down(90)}C93 ${down(76)} 93 ${down(62)} 93 43Z`
          ),
          c.main,
          [
            fill(
              path(`M80 40C82 ${down(74)} 74 ${down(92)} 52 ${down(112)}L100 ${down(116)}L100 36Z`),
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
      patches.map(([u, v, paint = c.shade]) =>
        fill(ellipse(...on(s, u, v), s.rx * 0.18, s.ry * 0.28), paint)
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
  mushroom: (at) => [
    fill(at(path("M-3.5 0L-3 9Q0 11 3 9L3.500 0Z")), color.cream.light),
    fill(
      at(path("M-11 2C-11 -7 -5 -10 0 -10C5 -10 11 -7 11 2C6 4 -6 4 -11 2Z")),
      color.brown.light,
      [fill(at(path("M-7 1.500C-5 -4 5 -4 7 1.500C3 3 -3 3 -7 1.500Z")), color.butter.light)]
    ),
  ],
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

/* --------------------------------------------------------------- tools --- */

/** Tools run from lower left to upper right with the working end on top. */
export const tools = {
  woodenSpoon: (at = (p) => p) => [
    fill(at(line("M14 113L78 49", 23, 19)), color.wood.main, [
      fill(at(path("M8 128L84 52L100 62L20 142Z")), color.wood.shade),
    ]),
    fill(
      at(
        path(
          "M70 54C68 38 76 16 94 6C108 -2 126 10 122 30C119 48 104 62 86 60Q74 64 66 68L60 60Q70 56 70 54Z"
        )
      ),
      color.wood.main,
      [fill(at(path("M126 10C116 40 104 50 78 56L84 74L134 60Z")), color.wood.shade)]
    ),
    fill(at(ellipse(96, 28, 14, 20, 38)), color.wood.shade),
  ],
  whisk: (at = (p) => p) => {
    const wire = color.blue.main;
    return [
      ...[
        "M56 72C50 34 72 2 96 5C122 8 122 50 60 76",
        "M57 73C62 44 80 18 96 7",
        "M59 75C92 52 104 24 97 7",
      ].map((d) => fill(at(line(d, 7)), wire)),
      fill(at(line("M17 111L53 75", 26, 17)), color.orange.main, [
        fill(at(path("M42 74L56 90L66 76L52 62Z")), color.orange.shade),
      ]),
    ];
  },
};

/** Puts a tool into a vessel, standing in the food. */
export const standing = (tool, x, y, size, turn = 0) =>
  tools[tool]((shape) => place(shape, x, y, size, turn));

/* -------------------------------------------------- whole ingredients ---- */

export const ingredients = {
  tomato: () => [
    fill(
      path("M64 25C98 22 124 44 124 76C124 108 98 126 64 126C30 126 4 108 4 76C4 44 30 22 64 25Z"),
      color.red.main
    ),
    mark(64, 74, 48, color.red.shade, 11),
    fill(
      path(
        "M60 2Q65 0 70 3L70 22Q82 11 100 16Q92 30 74 31Q84 38 86 48Q72 44 64 36Q54 46 40 49Q42 38 52 31Q34 30 27 17Q46 11 59 22Z"
      ),
      color.green.main
    ),
  ],
  egg: () => [
    fill(
      path("M80 3C104 4 114 40 113 72C112 106 92 125 62 125C32 125 13 104 14 78C15 44 50 1 80 3Z"),
      color.butter.main
    ),
    fill(ellipse(63, 73, 28.5, 32.5, 6), color.yolk.main),
    mark(63, 75, 25, color.yolk.shade, 7),
  ],
  onion: () => [
    fill(
      path(
        "M60 3Q66 0 68 6C70 22 78 28 94 36C114 46 124 60 124 78C124 104 98 120 64 120C30 120 4 104 4 78C4 60 14 46 34 36C50 28 58 22 60 3Z"
      ),
      color.purple.main,
      [
        fill(
          path("M68 0C72 26 100 40 102 74C103 98 90 112 66 124L132 128L132 0Z"),
          color.purple.shade
        ),
        fill(line("M52 40C34 54 26 74 32 98", 4.6), color.purple.light),
        fill(line("M64 34C56 56 54 80 60 108", 4.6), color.purple.light),
      ]
    ),
    fill(path("M50 116Q64 122 78 116L74 126Q64 129 54 126Z"), color.butter.deep),
  ],
  garlic: () => [
    fill(
      path(
        "M58 5Q64 1 70 5C70 24 80 32 94 42C114 56 124 70 122 90C120 112 96 122 64 122C32 122 8 112 6 90C4 70 14 56 34 42C48 32 58 24 58 5Z"
      ),
      color.cream.main,
      [
        fill(
          path("M70 0C72 28 104 48 104 84C104 104 94 114 76 126L132 128L132 0Z"),
          color.cream.shade
        ),
        fill(line("M58 32C40 52 34 80 44 116", 4), color.cream.deep),
        fill(line("M68 32C82 54 88 82 80 116", 4), color.cream.deep),
      ]
    ),
    fill(path("M46 116Q64 123 82 116L77 126Q64 129 51 126Z"), color.butter.deep),
  ],
  mushroom: () => [
    fill(path("M46 66L42 108Q44 124 64 124Q84 124 86 108L82 66Z"), color.butter.light, [
      fill(path("M72 60Q80 96 66 128L100 128L96 60Z"), color.butter.shade),
    ]),
    fill(
      path("M4 62C4 26 32 6 64 6C96 6 124 26 124 62C124 76 100 82 64 82C28 82 4 76 4 62Z"),
      color.brown.light,
      [
        fill(path("M100 6C108 40 96 66 60 84L132 90L132 6Z"), color.brown.main),
        fill(ellipse(38, 36, 11, 8, -30), color.butter.main),
        fill(ellipse(70, 24, 8, 5.5, 5), color.butter.main),
        fill(ellipse(64, 54, 9, 6.5, 0), color.butter.main),
      ]
    ),
  ],
  carrot: () => [
    fill(line("M88 42C90 26 96 14 104 6", 9), color.green.main),
    fill(line("M90 42C102 38 114 34 123 24", 9), color.green.shade),
    fill(line("M86 40C80 28 78 18 80 8", 9), color.green.light),
    fill(
      path("M70 34C82 26 104 46 96 60C84 84 44 114 12 124Q4 126 6 118C16 86 46 48 70 34Z"),
      color.orange.main,
      [
        fill(path("M104 48C92 76 52 102 4 122L20 134L112 90Z"), color.orange.shade),
        fill(line("M54 52L66 60", 4.6), color.orange.shade),
        fill(line("M36 76L50 86", 4.6), color.orange.deep),
        fill(line("M70 72L80 78", 4.6), color.orange.deep),
      ]
    ),
  ],
  lemon: () => [
    fill(
      path(
        "M20 100C4 76 14 40 44 24C64 13 86 14 100 22Q110 24 120 16Q125 15 124 21Q118 32 118 42C122 72 104 100 78 110C58 117 40 114 30 108Q20 108 10 116Q4 117 5 111Q14 106 20 100Z"
      ),
      "#fdd421",
      [
        fill(path("M126 26C118 72 82 104 26 108L60 134L132 100Z"), color.yolk.main),
        fill(line("M30 70C32 54 42 42 56 36", 6), color.butter.light),
      ]
    ),
  ],
};
