import {
  area,
  ball,
  color,
  ellipse,
  fill,
  leaf,
  line,
  oval,
  path,
  place,
  stroke,
} from "./shared.mjs";

/** Fruit, vegetables and whole spices with an outline of their own. */
export const produce = {
  bellPepper: {
    colors: { skin: "red", stem: "green" },
    draw: ({ skin, stem }) => [
      area(
        "M64 34C78 22 104 24 113 44C121 66 110 100 97 115C88 124 76 121 64 116C52 122 40 124 31 115C17 100 7 66 15 44C24 24 50 22 64 34Z",
        skin.main,
        [
          area("M102 20C114 60 104 100 44 126L130 130L130 20Z", skin.shade),
          stroke("M46 40C39 62 42 88 49 104", 5, skin.shade, 3),
          stroke("M83 40C90 62 88 88 80 102", 5, skin.shade, 3),
          stroke("M25 70Q22 52 32 43", 8, skin.light),
        ]
      ),
      area(
        "M42 34C48 26 54 26 58 26C58 18 56 12 52 8C54 2 64 0 67 5C71 12 71 20 71 26C78 26 84 28 88 34C80 40 74 38 65 44C58 38 50 40 42 34Z",
        stem.main
      ),
    ],
  },

  cabbage: {
    colors: { leaves: "green" },
    draw: ({ leaves: c }) => [
      oval(64, 64, 59, 57, c.main, [area("M88 0C108 50 96 96 40 128L130 128L130 0Z", c.shade)]),
      area("M62 120C22 116 4 84 11 48C38 50 60 78 62 120Z", c.light, [
        stroke("M56 116C48 90 36 70 22 58", 4.6, c.main),
      ]),
      area("M66 120C106 116 124 84 117 48C90 50 68 78 66 120Z", c.shade, [
        stroke("M72 116C80 90 92 70 106 58", 4.6, c.main),
      ]),
      ...["M64 112C61 84 61 52 64 22", "M62 74C56 58 46 46 36 38", "M63 66C70 50 80 42 90 36"].map(
        (d, i) => stroke(d, i ? 4.6 : 7, color.butter.light, 3)
      ),
    ],
  },

  sprouts: {
    colors: { leaves: "green", inside: "butter" },
    draw({ leaves: c, inside }) {
      const body =
        "M0 -34C18 -34 31 -16 30 6C29 24 16 33 0 33C-16 33 -29 24 -30 6C-31 -16 -18 -34 0 -34Z";
      const whole = (x, y, size, turn) => {
        const at = (d) => place(typeof d === "string" ? path(d) : d, x, y, size, turn);
        return [
          fill(at(line("M0 26L0 32", 18)), inside.light),
          fill(at(body), c.main, [
            fill(at("M14 -40C22 -10 16 20 -4 40L40 40L40 -40Z"), c.shade),
            fill(at("M-6 38C-6 12 8 -8 29 -13C38 10 26 38 -6 38Z"), c.main, [
              fill(at("M26 -20C30 6 20 26 0 40L40 40L40 -20Z"), c.shade),
            ]),
            fill(at("M8 38C-32 38 -38 6 -28 -12C-10 -8 8 10 8 38Z"), c.light),
            fill(at(line("M-2 30Q-8 12 -20 2", 3.4, 2)), c.main),
            fill(at(line("M-14 -20Q-4 -27 8 -26", 3.4)), c.light),
          ]),
        ];
      };
      const half = (x, y, size, turn) => {
        const at = (d) => place(typeof d === "string" ? path(d) : d, x, y, size, turn);
        const inner = path(body).map(([px, py]) => [px * 0.84, py * 0.86]);
        return [
          fill(at(line("M0 26L0 32", 18)), inside.light),
          fill(at(body), c.shade),
          fill(at(inner), inside.light, [
            ...["M-17 16C-22 -4 -12 -20 0 -23", "M17 16C22 -4 12 -20 3 -22"].map((d) =>
              fill(at(line(d, 4)), c.light)
            ),
            ...["M-8 8C-10 -4 -5 -10 0 -12", "M9 8C11 -3 7 -9 4 -11"].map((d) =>
              fill(at(line(d, 3.6)), c.light)
            ),
            fill(at("M-9 36C-5 18 -4 8 0 0C4 8 5 18 9 36Z"), inside.main),
          ]),
        ];
      };
      return [...whole(86, 38, 0.95, 24), ...whole(36, 54, 1.08, -20), ...half(82, 92, 1.12, 10)];
    },
  },

  pumpkin: {
    colors: { skin: "orange", stem: "green" },
    draw: ({ skin, stem }) => [
      stroke("M64 34C62 22 66 12 76 6", 13, stem.main, 11),
      oval(100, 74, 26, 38, skin.deep),
      oval(28, 74, 26, 38, skin.main),
      oval(84, 74, 27, 44, skin.shade),
      oval(45, 74, 27, 44, skin.main, [oval(56, 78, 26, 48, skin.shade)]),
      oval(64, 75, 23, 46, skin.main),
      stroke("M13 76Q12 60 22 50", 7, skin.light),
    ],
  },

  butternut: {
    colors: { skin: "orange", stem: "brown" },
    turn: () => 28,
    draw: ({ skin, stem }) => [
      stroke("M64 16C63 6 66 0 72 -6", 11, stem.main, 9),
      area(
        "M64 8C80 8 86 18 85 34C84 52 88 58 98 70C116 94 100 126 64 126C28 126 12 94 30 70C40 58 44 52 43 34C42 18 48 8 64 8Z",
        skin.main,
        [
          area("M76 0C74 40 78 60 88 78C94 100 78 116 40 124L64 134L120 130L120 0Z", skin.shade),
          stroke("M31 92Q30 80 40 70", 7, skin.light),
          stroke("M52 44L52 26", 6, skin.light),
        ]
      ),
    ],
  },

  ginger: {
    colors: { skin: "tan", flesh: "butter" },
    draw: ({ skin, flesh }) => {
      const limbs = [
        ["M22 82C46 74 78 84 106 68", 36],
        ["M44 76C40 62 44 48 36 34", 26],
        ["M82 72C88 58 98 48 100 32", 24],
        ["M64 84C70 96 78 104 90 110", 24],
      ];
      return [
        ...limbs.map(([d, w]) => fill(line(d, w), skin.shade)),
        ...limbs.map(([d, w]) =>
          fill(
            line(d, w - 6).map(([x, y]) => [x - 2.5, y - 3]),
            skin.main
          )
        ),
        oval(100, 30, 10, 7, flesh.main, [oval(99, 29, 6, 4, flesh.light)]),
        ...["M30 54Q38 58 48 52", "M56 74Q60 84 56 94", "M80 56Q88 62 96 58"].map((d) =>
          stroke(d, 3.8, skin.shade)
        ),
        stroke("M14 78Q18 70 28 70", 5, skin.light),
      ];
    },
  },

  artichoke: {
    colors: { leaves: "green" },
    draw: ({ leaves: c }) => {
      const scale = (x, y, turn, size = 1, lit = false) => {
        const at = (shape) => place(shape, x, y, size, turn);
        return fill(
          at(path("M0 2C-24 -4 -22 -30 0 -46C22 -30 24 -4 0 2Z")),
          lit ? c.light : c.main,
          [fill(at(path("M2 8C12 -8 10 -26 0 -48L40 -44L40 10Z")), lit ? c.main : c.shade)]
        );
      };
      return [
        stroke("M64 100L64 121", 17, c.main),
        oval(64, 78, 36, 34, c.shade),
        scale(46, 58, -17, 1.05),
        scale(83, 59, 19),
        scale(64, 53, 0, 1.1, true),
        scale(31, 82, -32, 1.05, true),
        scale(97, 83, 34),
        scale(50, 82, -9, 1.1),
        scale(80, 83, 12, 1.05),
        scale(29, 103, -50, 0.9),
        scale(99, 103, 50, 0.9),
        scale(45, 109, -20, 1.05),
        scale(84, 109, 22),
        scale(64, 111, 2, 1.12, true),
      ];
    },
  },

  leek: {
    colors: { leaves: "green" },
    turn: () => 32,
    draw: ({ leaves: c }) => {
      const strap = (d, paint, rib) => fill(line(d, 21, 11), paint, [stroke(d, 3.6, rib, 2)]);
      return [
        strap("M58 74C52 48 38 30 24 18", c.shade, c.main),
        strap("M70 74C78 50 92 36 106 28", c.shade, c.main),
        strap("M64 78C62 50 66 26 72 4", c.main, c.light),
        area("M49 62C56 70 72 70 79 62L76 106C76 116 52 116 52 106Z", color.cream.light, [
          area("M40 40L90 40L90 76C76 84 56 82 40 74Z", c.light),
          area("M68 40L66 130L100 130L100 40Z", color.cream.shade),
          area("M68 40L90 40L90 76C82 80 74 81 67 81Z", c.main),
        ]),
      ];
    },
  },

  sprig: {
    colors: { leaves: "forest", stem: "brown" },
    settings: { form: "needles" },
    choices: { form: ["needles", "round"] },
    turn: () => 26,
    draw: ({ form, leaves: c, stem }) => {
      const needle = ([y, side, reach, rise, lit]) =>
        stroke(
          `M64 ${y}Q${64 + side * reach * 0.6} ${y - 4} ${64 + side * reach} ${y - rise}`,
          12,
          lit ? c.light : c.main,
          8
        );
      const round = ([y, side, reach, , lit]) => {
        const r = reach * 0.6;
        return oval(
          64 + side * r,
          y - 6,
          r * 0.82,
          r * 0.56,
          lit ? c.light : c.main,
          [],
          side * -30
        );
      };
      return [
        stroke("M62 126C66 92 60 52 65 18", 6, stem.main, 4),
        ...[
          [106, -1, 25, 17, false],
          [94, 1, 31, 24, false],
          [78, -1, 30, 20, true],
          [66, 1, 25, 21, false],
          [50, -1, 24, 20, false],
          [40, 1, 22, 20, true],
        ].map(form === "needles" ? needle : round),
        form === "needles" ? stroke("M65 26L67 5", 11, c.main, 8) : oval(66, 12, 9, 12, c.main),
      ];
    },
  },

  starAnise: {
    colors: { pods: "brown", seeds: "yolk" },
    draw: ({ pods: c, seeds }) => [
      ...[
        [4, 1.02, true],
        [54, 0.86, false],
        [97, 1, true],
        [146, 0.92, false],
        [188, 1.05, false],
        [238, 0.88, true],
        [288, 1, false],
        [327, 0.82, false],
      ].flatMap(([turn, size, seeded]) => {
        const at = (shape) => place(shape, 64, 64, size, turn);
        return [
          fill(at(path("M0 4C-19 -12 -20 -36 0 -62C18 -40 19 -14 0 4Z")), c.main, [
            fill(at(path("M0 10L0 -70L30 -70L30 10Z")), c.shade),
          ]),
          ...(seeded ? [fill(at(ellipse(0, -31, 6.4, 9.6, 0)), seeds.main)] : []),
        ];
      }),
      oval(64, 64, 10, 9, c.deep),
    ],
  },

  cinnamon: {
    colors: { bark: "brown" },
    draw: ({ bark: c }) =>
      [
        [0, 0],
        [-8, 38],
      ].flatMap(([dx, dy]) => {
        const at = (shape) => shape.map(([x, y]) => [x + dx, y + dy]);
        return [
          fill(at(line("M34 60L112 22", 34)), c.main, [
            fill(at(path("M20 92L16 74L124 22L140 40Z")), c.shade),
            fill(at(line("M56 40L92 22", 4.6)), c.light),
          ]),
          fill(at(ellipse(28, 63, 13, 18, -26)), c.light, [
            fill(at(line("M22 74C12 60 26 44 34 54C40 64 28 76 25 65", 4.4)), c.deep),
          ]),
        ];
      }),
  },

  banana: {
    colors: { skin: "lemon", tips: "brown" },
    draw: ({ skin, tips }) => [
      area(
        "M20 12C24 8 32 8 34 14C34 24 36 32 42 42C56 66 82 80 112 80C122 80 126 88 122 96C104 114 62 116 36 92C16 72 12 42 20 12Z",
        skin.main,
        [
          area("M10 40C22 84 62 104 130 84L130 126L0 126Z", skin.shade),
          area("M10 0L40 0L38 20L10 22Z", tips.main),
          area("M112 74L132 74L132 104L115 100Z", tips.main),
          stroke("M32 40C36 56 46 68 58 76", 6, skin.light),
        ]
      ),
    ],
  },

  strawberry: {
    colors: { fruit: "red", leaves: "green", seeds: "butter" },
    draw: ({ fruit, leaves, seeds }) => [
      area(
        "M64 30C84 16 113 27 113 55C113 82 94 106 78 119C70 125 58 125 50 119C34 106 15 82 15 55C15 27 44 16 64 30Z",
        fruit.main,
        [
          area("M98 16C108 60 90 96 44 124L70 134L130 100L130 16Z", fruit.shade),
          stroke("M25 64Q22 48 32 38", 7.5, fruit.light),
          ...[
            [44, 58],
            [70, 62],
            [94, 54],
            [54, 84],
            [80, 84],
            [66, 104],
          ].map(([x, y], i) => oval(x, y, 3.4, 5, seeds.main, [], i % 2 ? 12 : -12)),
        ]
      ),
      area(
        "M64 24C60 16 62 8 66 3C70 6 71 14 70 22C80 14 92 14 102 22C96 32 88 34 80 33C82 40 78 46 74 50C68 46 65 42 64 37C62 42 58 47 52 50C49 45 47 40 49 33C40 34 32 31 27 22C38 14 52 14 64 24Z",
        leaves.main
      ),
    ],
  },

  pineapple: {
    colors: { fruit: "yolk", leaves: "forest" },
    draw: ({ fruit, leaves: c }) => [
      ...leaf(56, 48, 42, 20, -46, c),
      ...leaf(72, 48, 42, 20, 46, c),
      ...leaf(58, 46, 48, 20, -20, c),
      ...leaf(70, 46, 48, 20, 20, c),
      ...leaf(64, 46, 54, 20, 0, c),
      area(
        "M64 38C88 36 100 54 100 80C100 106 88 126 64 126C40 126 28 106 28 80C28 54 40 36 64 38Z",
        fruit.main,
        [
          area("M84 30C96 66 88 104 52 130L120 130L120 30Z", fruit.shade),
          ...[
            "M22 82Q44 98 62 130",
            "M28 50Q72 74 96 118",
            "M62 34Q92 46 110 78",
            "M108 84Q80 102 68 132",
            "M100 46Q58 78 36 118",
            "M58 34Q38 46 20 70",
          ].map((d) => stroke(d, 4.6, fruit.deep)),
          stroke("M36 78Q35 64 42 54", 5.5, fruit.light),
        ]
      ),
    ],
  },

  melon: {
    colors: { flesh: "red", rind: "forest", seeds: "charcoal" },
    settings: { seeded: true },
    turn: () => -14,
    uses: (key, { seeded }) => key !== "seeds" || seeded,
    draw: ({ flesh, rind, seeds, seeded }) => [
      area("M4 38C4 80 30 108 64 108C98 108 124 80 124 38L64 32Z", rind.main, [
        area("M12 34C13 76 34 99 64 99C94 99 115 76 116 34Z", color.butter.light),
        area("M18 30C19 72 38 92 64 92C90 92 109 72 110 30Z", flesh.main, [
          area("M96 20C94 56 78 76 40 96L130 110L130 20Z", flesh.shade),
        ]),
        ...(seeded
          ? [
              [44, 58, 18],
              [66, 70, 0],
              [86, 54, -18],
            ].map(([x, y, turn]) => oval(x, y, 4.4, 7, seeds.main, [], turn))
          : []),
      ]),
    ],
  },

  kiwi: {
    colors: { skin: "brown", flesh: "green", core: "shell" },
    draw: ({ skin, flesh, core }) => [
      oval(64, 66, 60, 54, skin.shade),
      oval(62, 63, 59, 53, skin.main, [
        oval(62, 63, 52, 46, flesh.light, [
          area("M92 10C100 60 84 92 30 116L130 130L130 10Z", flesh.main),
        ]),
      ]),
      oval(62, 63, 17, 14, core.main),
      ...Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2 + 0.2;
        return oval(
          62 + Math.cos(a) * 28,
          63 + Math.sin(a) * 24,
          5,
          3,
          color.charcoal.deep,
          [],
          (a * 180) / Math.PI
        );
      }),
    ],
  },

  coconut: {
    colors: { husk: "brown", flesh: "cream" },
    draw: ({ husk, flesh }) => [
      oval(65, 67, 60, 56, husk.deep),
      oval(63, 64, 59, 55, husk.main),
      oval(62, 62, 48, 44, flesh.light),
      oval(62, 62, 34, 30, flesh.deep, [oval(67, 69, 34, 30, flesh.shade)]),
      ...[
        [8, 70],
        [15, 88],
        [28, 103],
      ].map(([x, y]) => stroke(`M${x} ${y}L${x + 4} ${y + 5}`, 4.4, husk.light)),
    ],
  },

  pomegranate: {
    colors: { skin: "red" },
    draw: ({ skin }) => [
      area("M44 30L42 4L56 13L65 2L74 13L88 4L86 30Z", skin.shade),
      ball(64, 74, 54, skin, 51),
      area("M66 52C86 48 100 60 98 78C94 94 76 100 62 92C52 82 52 60 66 52Z", color.shell.main),
      ...[
        [70, 64, 8.4],
        [87, 69, 6.6],
        [66, 82, 6.8],
        [82, 85, 8.8],
        [77, 74, 4.6],
      ].map(([x, y, r]) => ball(x, y, r, { main: skin.main, shade: skin.deep })),
      stroke("M20 78Q19 58 32 46", 8, skin.light),
    ],
  },

  eggplant: {
    colors: { skin: "purple", stem: "green" },
    turn: () => 14,
    draw: ({ skin, stem }) => [
      area(
        "M98 34C108 52 104 82 84 104C66 124 34 126 18 108C4 90 12 66 32 58C52 50 58 34 70 24C80 18 92 22 98 34Z",
        skin.main,
        [
          area("M96 20C104 60 84 100 14 106L20 134L128 134L128 20Z", skin.shade),
          stroke("M22 88Q24 74 40 68", 8, skin.light),
        ]
      ),
      stroke("M86 26C88 16 96 8 106 6", 12, stem.main, 10),
      area(
        "M64 34C62 22 74 12 88 14C102 16 110 28 106 42C102 50 98 46 95 40C93 46 90 50 86 46C82 42 82 38 80 34C76 40 66 42 64 34Z",
        stem.main
      ),
    ],
  },

  peach: {
    colors: { skin: "pink", blush: "coral", leaf: "green" },
    draw: ({ skin, blush, leaf: c }) => [
      stroke("M66 30C65 22 68 16 72 12", 7, color.brown.main),
      ...leaf(68, 24, 42, 26, 62, c),
      area(
        "M64 31C82 18 116 26 118 66C118 100 92 122 64 122C36 122 10 100 10 66C12 26 46 18 64 31Z",
        skin.main,
        [
          area("M104 26C114 68 96 102 54 126L130 130L130 26Z", blush.light),
          stroke("M65 30C56 50 56 74 62 94", 5, skin.shade, 3),
          stroke("M21 68Q20 48 34 39", 8, skin.light),
        ]
      ),
    ],
  },
};
