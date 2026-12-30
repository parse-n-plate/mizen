import { ellipse, line, path, place } from "./geometry.mjs";
import { buildIngredient } from "./ingredient.mjs";
import { fill, reshape } from "./layers.mjs";
import { color } from "./palette.mjs";

/**
 * Small foods, drawn around 0,0. The same drawing is used on a dish, inside the
 * taco, and as a food of its own. Each kind has variants, and each variant names
 * the color it starts with. The first variant is used when none is named.
 */
const cube = (at, c, x, y, turn) => {
  const side = (d) => at(place(path(d), x, y, 1, turn));
  return fill(side("M-8 -6L5 -8L9 -2L7 6L-5 8L-9 2Z"), c.main, [
    fill(side("M-9 3L1 1L9 -4L12 12L-10 12Z"), c.shade),
    fill(side("M-9 -4L5 -10L9 -3L-2 0Z"), c.light),
  ]);
};

/** Pale butter needs a stronger mark than the other colors. */
const markOf = (c) => (c === color.butter ? c.deep : c.shade);

const LEAF =
  "M-15 5C-19 -3 -11 -8 -9 -11C-6 -17 2 -16 5 -12C12 -14 18 -7 14 -1C18 6 9 12 3 9C-3 14 -13 12 -15 5Z";

/** Almost round, and flatter on one side, with a mark that is fullest in the middle. */
const BALL = path(
  "M-8 .4C-8.2 -4.4 -4.6 -8 .3 -8C4.9 -8 8.1 -4.5 8 .1C7.9 4.8 4.3 8 -.4 7.9C-4.8 7.8 -7.8 4.7 -8 .4Z"
);
const MARK = path(
  "M6.6 -.9C7 3 3.6 6.8 -.3 6.6C-1.7 6.5 -1.6 5 -.4 4.7C2.3 4 4.1 2.2 4.9 -.8C5.2 -2 6.5 -2 6.6 -.9Z"
);

/** Lumpy and matte, as minced meat is. */
const MEATBALL = path(
  "M-8 1C-9 -2 -7 -4 -5.6 -6C-3.6 -8.6 -1 -7.4 1 -8.2C4 -8.8 6 -6.4 7.2 -4.4C9 -2 7.8 .6 8 2.6C7.6 5.6 5 6.4 3.4 7.6C1 9 -1.4 7.6 -3.6 7.4C-6.6 6.6 -6.8 3.6 -8 1Z"
);

/** A ruffled lettuce leaf. `paint` and `rib` let a salad vary its leaves. */
export const lettuce = (at, paint, rib) => [
  fill(at(path(LEAF)), paint, [fill(at(line("M-9 5Q0 0 8 -7", 2.4, 1.4)), rib)]),
];

export const mushroom = (at, { cap, stem, gills }, shaded = false) => [
  fill(
    at(path("M-3.5 0C-3.5 4 -4 6 -3.6 8.5C-2 10.8 2 10.8 3.6 8.5C4 6 3.5 4 3.5 0Z")),
    stem.light,
    shaded ? [fill(at(path("M1.2 0C2 4 2 8 0.5 12L6 12L6 0Z")), stem.shade)] : []
  ),
  fill(
    at(
      path(
        "M-10.9 .2C-10.6 -7 -5 -10 0 -10C5 -10 10.6 -7 10.9 .2C11.1 1.9 10.2 2.4 8.8 2.7C4 3.7 -4 3.7 -8.8 2.7C-10.2 2.4 -11.1 1.9 -10.9 .2Z"
      )
    ),
    cap.light,
    [
      ...(shaded ? [fill(at(path("M5 -11C9 -6 9 -1 6 5L13 5L13 -11Z")), cap.main)] : []),
      fill(at(path("M-7 1.5C-5 -4 5 -4 7 1.5C3 3 -3 3 -7 1.5Z")), gills.light),
    ]
  ),
];

const kinds = {
  ball: {
    plain: {
      tone: "red",
      draw: (at, c) => [fill(at(BALL), c.main, [fill(at(MARK), markOf(c))])],
    },
    meat: {
      tone: "brown",
      draw: (at, c) => [
        fill(at(MEATBALL), c.shade, [
          fill(at(MEATBALL.map(([x, y]) => [x - 1.8, y - 1.3])), c.main),
          ...[
            [-3.4, -2.6, 20],
            [1.8, -4, -25],
            [-0.4, 2.4, 10],
          ].map(([x, y, turn]) => fill(at(ellipse(x, y, 1.5, 1.1, turn)), c.shade)),
        ]),
      ],
    },
  },
  cubes: {
    one: { tone: "orange", draw: (at, c) => [cube(at, c, 0, 0, 0)] },
    three: {
      tone: "lemon",
      draw: (at, c) => [cube(at, c, -10, -2, -8), cube(at, c, 5, -7, 10), cube(at, c, 9, 6, -4)],
    },
    five: {
      tone: "red",
      draw: (at, c) => [
        cube(at, c, -13, -6, 8),
        cube(at, c, 3, -9, -10),
        cube(at, c, 17, -3, 14),
        cube(at, c, -5, 6, -6),
        cube(at, c, 11, 10, 10),
      ],
    },
  },
  leaf: {
    herb: {
      tone: "green",
      draw: (at, c) => [
        fill(at(path("M-9 1C-6 -6 3 -7 9 -2C5 5 -4 7 -9 1Z")), c.main, [
          fill(at(path("M-9 1Q0 0 9 -2C5 5 -4 7 -9 1Z")), c.shade),
        ]),
      ],
    },
    basil: {
      tone: "forest",
      draw: (at, c) => [
        fill(at(path("M-12 3C-13 -8 0 -18 13 -18C14 -8 5 1 -12 3Z")), c.light, [
          fill(at(path("M-12 3Q2 -6 13 -18C14 -8 5 1 -12 3Z")), c.main),
        ]),
        fill(at(path("M-12 3C-2 -7 13 -6 21 2C13 9 -4 9 -12 3Z")), c.light, [
          fill(at(path("M-12 3Q4 3 21 2C13 9 -4 9 -12 3Z")), c.main),
        ]),
      ],
    },
    lettuce: {
      tone: "green",
      draw: (at, c) => [
        fill(at(path(LEAF)), c.light, [
          // Lighter than the leaf, which is already the light tone.
          fill(at(line("M-15.6 1Q-15.6 -6 -10.4 -11", 3, 3)), c.glow ?? c.light),
          // A pale rib with veins is what tells lettuce from other leaves.
          ...["M-5 3.5Q-5 -2 -7 -6", "M0 0Q1 -5 0 -10", "M-1 1Q5 3 9 2"].map((d) =>
            fill(at(line(d, 1.8, 1)), c.main)
          ),
          fill(at(line("M-16 8Q-2 2 8 -7", 5, 1.6)), color.butter.light),
        ]),
      ],
    },
  },
  egg: {
    // The whole ingredient, made small.
    half: {
      tone: "cream",
      draw: (at, c, tone) =>
        reshape(buildIngredient({ family: "half", color: tone, lean: 72 }), (shape) =>
          at(shape.map(([x, y]) => [(x - 64) * 0.215, (y - 64) * 0.195]))
        ).map((layer, i) => (i ? layer : { ...layer, paint: c.light })),
    },
    fried: {
      tone: "cream",
      draw: (at, c) => [
        fill(
          at(
            path(
              "M-17 2C-20 -7 -9 -12 -3 -10C3 -15 16 -11 16 -3C21 4 12 11 5 9C-1 14 -15 11 -17 2Z"
            )
          ),
          c.main,
          [
            fill(
              at(
                path(
                  "M-18 1C-21 -8 -10 -13 -4 -11.5C2 -16 15 -13 15 -4.5C19.5 2 11 9 4 7C-2 12 -16 9 -18 1Z"
                )
              ),
              c.light
            ),
          ]
        ),
        fill(at(ellipse(-1, -1, 7.5, 6.5)), color.yolk.main, [
          fill(at(MARK.map(([x, y]) => [x * 0.85 - 1, y * 0.74 - 1])), color.yolk.shade),
        ]),
      ],
    },
  },
  ring: {
    scallion: {
      tone: "green",
      draw: (at, c) => [
        fill(at(ellipse(0, 0, 4.4, 3.6)), c.light),
        fill(at(ellipse(0, 0, 1.9, 1.5)), c.deep),
      ],
    },
    olive: {
      tone: "charcoal",
      draw: (at, c) => [
        fill(at(ellipse(0, 0, 11, 9.5)), c.main, [
          fill(at(ellipse(-1.5, -1.5, 10.5, 8.5)), c.light),
        ]),
        fill(at(ellipse(-0.5, -1, 4, 3.4)), c.deep),
      ],
    },
    cucumber: {
      tone: "green",
      draw: (at, c) => [
        fill(at(path("M-19 -4L-16 10C-10 18 10 18 16 10L19 -4Z")), color.butter.main, [
          ...[-10, -2, 7].map((x) => fill(at(line(`M${x} 6L${x * 0.9} 16`, 2)), c.light)),
        ]),
        fill(at(ellipse(0, -4, 19, 11)), color.butter.light),
        fill(at(ellipse(0, -4, 11.5, 6.4)), c.light),
        fill(at(ellipse(0.5, -4, 5.5, 2.6)), color.butter.light),
      ],
    },
  },
  sauce: {
    chunky: {
      tone: "red",
      draw: (at, c) => [
        fill(
          at(
            path(
              "M-37 2C-36 -6 -28 -8 -24 -12C-20 -18 -8 -18 -4 -13C4 -14 14 -10 20 -8C32 -8 39 0 38 6C37 14 26 17 18 16C8 15 2 16 -8 15C-16 13 -20 14 -21 20C-22 26 -27 25 -27 18C-27 12 -36 10 -37 2Z"
            )
          ),
          c.main,
          [
            fill(at(path("M-40 6C-20 12 16 12 40 2L40 30L-40 30Z")), c.shade),
            ...[
              [-19, -4, 40],
              [2, 4, 10],
              [23, 0, -30],
            ].map(([x, y, turn]) => fill(at(ellipse(x, y, 4, 2.9, turn)), color.butter.main)),
          ]
        ),
      ],
    },
    swirl: {
      tone: "butter",
      draw: (at, c) => [
        fill(at(path("M-13 0C-11 -6 0 -7 9 -4C15 -1 11 5 4 4C-2 7 -14 6 -13 0Z")), c.light),
      ],
    },
  },
  strips: {
    fan: {
      tone: "orange",
      draw: (at, c) =>
        Array.from({ length: 6 }, (_, i) => {
          const x = -20 + i * 8;
          return fill(
            at(line(`M${x * 0.55} -10Q${x * 1.15} -3 ${x} 11`, 7.5)),
            i % 2 ? c.main : color.butter.light
          );
        }),
    },
    single: {
      tone: "purple",
      draw: (at, c) => [fill(at(line("M-8 3Q0 -8 8 3", 3.2)), c.main)],
    },
  },
  rice: {
    scoop: {
      tone: "cream",
      draw: (at, c) => [
        fill(
          at(
            path(
              "M-18 6C-20 -4 -12 -8 -8 -12C0 -16 10 -12 13 -6C20 -2 20 8 14 12C4 17 -14 15 -18 6Z"
            )
          ),
          c.light,
          [
            fill(at(path("M-20 6C-6 10 10 6 18 -6L26 20L-20 20Z")), c.shade),
            ...[
              [-9, -2, 30],
              [2, -7, -30],
              [2, 4, 15],
            ].map(([x, y, turn]) => fill(at(ellipse(x, y, 3.2, 1.7, turn)), c.deep)),
          ]
        ),
      ],
    },
  },
  wedge: {
    tomato: {
      tone: "red",
      draw: (at, c) => [
        fill(
          at(path("M-18 17C-20 -6 -6 -20 14 -18C22 -10 24 6 18 18C6 22 -8 22 -18 17Z")),
          c.shade,
          [
            fill(at(path("M-11 22C-14 -2 0 -16 18 -16L30 26Z")), c.main),
            ...["M-2 14Q-3 4 4 -4", "M7 15Q6 7 12 1"].map((d) =>
              fill(at(line(d, 4.4, 2.8)), color.orange.main)
            ),
          ]
        ),
      ],
    },
  },
  mushroom: {
    slice: {
      tone: "brown",
      draw: (at, c) => mushroom(at, { cap: c, stem: color.cream, gills: color.butter }),
    },
  },
  dumpling: {
    steamed: {
      tone: "shell",
      draw: (at, c) => [
        fill(
          at(path("M-20 8C-21 -6 -12 -17 1 -18C14 -17 21 -6 20 8C14 16 -14 16 -20 8Z")),
          c.main,
          [
            fill(at(path("M-22 8C-4 12 14 6 17 -14L30 -14L30 22L-22 22Z")), c.shade),
            ...["M0 -17Q-6 -12 -8 -6", "M1 -17Q2 -11 1 -5", "M2 -17Q9 -12 10 -7"].map((d) =>
              fill(at(line(d, 2.4)), c.deep)
            ),
          ]
        ),
      ],
    },
  },
};

/** Each kind of topping with its variants, and the color each variant starts with. */
export const toppingVariants = Object.fromEntries(
  Object.entries(kinds).map(([kind, variants]) => [
    kind,
    Object.fromEntries(Object.entries(variants).map(([name, { tone }]) => [name, tone])),
  ])
);

/** Splits "leaf/basil" into its parts. "leaf" alone means its first variant. */
export const toppingName = (name) => {
  const [kind, variant = Object.keys(kinds[kind] ?? {})[0]] = name.split("/");
  if (!kinds[kind]?.[variant]) throw new Error(`Unknown topping "${name}"`);
  return [kind, variant];
};

/** Draws a topping through `at`, which places each shape. */
export const drawTopping = (name, at, tone) => {
  const [kind, variant] = toppingName(name);
  const { draw, tone: usual } = kinds[kind][variant];
  return draw(at, color[tone ?? usual], tone ?? usual);
};

/** `[name, across, front to back, size, turn, color]` on a surface. */
export const topping = (s, [name, u, v, size = 1, turn = 0, tone]) =>
  drawTopping(name, (shape) => place(shape, s.cx + u * s.rx, s.cy + v * s.ry, size, turn), tone);
