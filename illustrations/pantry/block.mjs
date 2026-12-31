import { area, fill, line, lobes, oval, soft, stroke } from "./shared.mjs";

const add = (...list) => list.reduce(([x, y], [a, b]) => [x + a, y + b]);
const times = ([x, y], k) => [x * k, y * k];

/** A box from its left corner. `a` runs toward you and `b` runs away, both to the right. */
const box = (o, a, b, h, c, { top = [], front = [], round = 4 } = {}) => {
  const [B, T, R] = [add(o, a), add(o, b), add(o, a, b)];
  const down = (p) => [p[0], p[1] + h];
  return fill(soft([o, T, R, down(R), down(B), down(o)], round), c.main, [
    fill(soft([B, add(R, [4, -2]), add(down(R), [4, 4]), down(B)], 0.5), c.shade),
    ...front,
    fill(soft([o, T, R, B], round * 0.8), c.light, top),
  ]);
};
/** A place on the top of a box. */
const on = (o, a, b) => (u, v) => add(o, times(a, u), times(b, v));

const kinds = {
  butter: ({ main }) => {
    const [a, b] = [
      [36, 18],
      [74, -34],
    ];
    return [box([30, 48], a, b, 34, main), box([4, 62], a, times(b, 0.11), 34, main, { round: 3 })];
  },
  cubes: ({ main, detail, texture }) => {
    const [a, b] = [
      [30, 14],
      [32, -14],
    ];
    const marks = {
      dots: [
        [24, 60, 2.6],
        [9, 78, 2],
        [22, 92, 3],
        [54, 52, 2.4],
        [42, 46, 1.8],
        [72, 84, 3],
        [88, 96, 2.2],
        [78, 98, 1.8],
      ].map(([x, y, r]) => oval(x, y, r * 1.2, r, detail.deep)),
      shine: ["M42 34Q50 30 58 27", "M11 64Q18 60 25 57", "M75 65Q82 61 90 58", "M7 74L8 84"].map(
        (d) => stroke(d, 5, detail.light)
      ),
    };
    return [
      box([32, 34], a, b, 30, main),
      box([1, 64], a, b, 30, main),
      box([64, 65], a, b, 30, main),
      ...(marks[texture] ?? []),
    ];
  },
  wrapped: ({ main, detail }) => {
    const [a, b] = [
      [36, 18],
      [84, -38],
    ];
    return [
      box([5, 52], a, b, 36, main),
      box(on([5, 52], a, b)(0, 0.3), a, times(b, 0.7), 36, detail, { round: 2 }),
      oval(94, 72, 15, 9, main.light, [], -24),
    ];
  },
  crumbled: ({ main, detail }) => [
    box([22, 42], [36, 18], [62, -28], 34, main, {
      round: 8,
      top: [oval(60, 38, 5, 3, detail.main), oval(84, 40, 3.4, 2.2, detail.main)],
    }),
    ...[
      [34, 68, 4.6, 4],
      [50, 84, 3, 3],
      [76, 78, 4, 4.6],
      [98, 62, 3, 3],
    ].map(([x, y, rx, ry]) => oval(x, y, rx, ry, detail.main)),
    ...[
      [14, 100, 13, 11, 10],
      [104, 102, 15, 12, -12],
      [42, 112, 9, 7.5, 0],
    ].map(([x, y, rx, ry, turn]) =>
      fill(lobes(x, y, rx, ry, 5, 0.1, turn), main.shade, [
        fill(lobes(x - 2, y - 2.5, rx, ry, 5, 0.1, turn), main.light),
      ])
    ),
  ],
  bar: ({ main }) => {
    const [o, a, b] = [
      [3, 62],
      [50, 30],
      [72, -36],
    ];
    const at = on(o, a, b);
    // The squares are a little uneven, with one snapped off in front.
    const squares = [0, 1, 2].flatMap((i) =>
      [0, 1, 2].map((j) => {
        const wobble = ((i * 5 + j * 3) % 4) * 0.012;
        const [u, v] = [0.06 + i * 0.31 + wobble, 0.06 + j * 0.31 - wobble];
        const corners = [
          at(u, v + wobble),
          at(u + wobble, v + 0.26),
          at(u + 0.26, v + 0.25 + wobble),
          at(u + 0.25, v),
        ];
        return fill(soft(corners, 3), main.shade, [
          fill(
            soft(corners, 3).map(([x, y]) => [x - 1.4, y - 2.2]),
            main.main
          ),
        ]);
      })
    );
    return [
      box(o, a, b, 15, main, { top: squares }),
      fill(
        soft(
          [
            [100, 72],
            [118, 84],
            [126, 98],
            [106, 108],
            [90, 96],
          ],
          4
        ),
        main.main,
        [
          area("M108 60L104 120L134 120L134 60Z", main.shade),
          fill(
            soft(
              [
                [100, 70],
                [118, 80],
                [124, 92],
                [106, 98],
                [92, 88],
              ],
              4
            ),
            main.light
          ),
        ]
      ),
    ];
  },
  wedge: ({ main, detail, rind, holes }) => {
    const [A, C, D] = [
      [3, 68],
      [88, 24],
      [125, 56],
    ];
    const h = 42;
    return [
      fill(soft([A, C, D, [125, 56 + h], [3, 68 + h]], [3, 6, 5, 6, 5]), main.main, [
        fill(soft([A, C, D], 2), main.light),
        ...(rind ? [fill(line("M88 20L128 55L128 102", 11), detail.main)] : []),
        ...(holes === "none"
          ? []
          : [
              [32, 88, 9.5, 8.5],
              [74, 98, 6, 5.4],
              [105, 82, 5.4, 6.4],
              ...(holes === "many"
                ? [
                    [58, 78, 5, 4.6],
                    [12, 104, 5.5, 5.5],
                    [90, 108, 8, 7],
                    [54, 106, 4, 3.6],
                  ]
                : []),
            ].map(([x, y, rx, ry]) => oval(x, y, rx, ry, main.deep))),
        // Seen from the side, so holes on the top are flatter.
        ...{
          none: [],
          few: [
            [80, 45, 8, 4.4],
            [101, 54, 4.6, 2.6],
            [52, 57, 4.4, 2.4],
          ],
          many: [
            [76, 45, 9, 5],
            [101, 51, 5.4, 3.2],
            [48, 58, 6, 3],
            [90, 34, 3.6, 2.2],
          ],
        }[holes].map(([x, y, rx, ry]) => oval(x, y, rx, ry, main.shade)),
      ]),
    ];
  },
  fillet: ({ main, detail }) => [
    area(
      "M3 74C6 54 34 34 72 27C98 22 122 30 125 46L125 62C122 80 96 86 74 94C52 103 22 108 9 100C3 96 3 86 3 74Z",
      detail.shade,
      [
        area(
          "M0 70C6 50 34 34 72 27C98 22 124 30 125 46C122 62 96 70 74 78C50 88 22 94 9 86C4 82 2 78 0 70Z",
          main.main,
          [
            ...[
              "M22 50C30 62 28 74 22 92",
              "M42 38C54 50 52 66 44 88",
              "M64 28C78 40 78 58 68 82",
              "M88 23C102 34 102 52 94 74",
            ].map((d) => stroke(d, 4.6, main.light, 3)),
          ]
        ),
      ]
    ),
    ...[
      [21, 97, 2.2],
      [35, 99, 2.8],
      [50, 98, 2.2],
      [66, 91, 2.8],
      [84, 85, 2.2],
      [100, 79, 2.6],
      [114, 68, 2.2],
    ].map(([x, y, r]) => oval(x, y, r * 1.3, r, detail.deep)),
  ],
  strips: ({ main, detail }) => {
    // One wavy strip, with the fat running along it.
    const d = "M12 96C22 66 42 98 58 74C72 50 88 76 116 32";
    const along = (by, width, end) =>
      fill(
        line(d, width, end).map(([x, y]) => [x + by * 0.5, y + by]),
        detail.main
      );
    return [
      fill(line(d, 42, 38), main.shade, [
        fill(
          line(d, 38, 34).map(([x, y]) => [x - 2.5, y - 4]),
          main.main
        ),
        along(-13, 9, 7),
        along(7, 6, 4),
      ]),
    ];
  },
  sheets: ({ main }) => [
    ...[
      [7, 31, 4],
      [-1, 18, -3],
    ].map(([dx, dy, tilt]) =>
      box([5 + dx, 46 + dy], [48, 26 + tilt], [66, -30 + tilt], 6, main, { round: 9 })
    ),
    box([4, 46], [50, 25], [69, -27], 6, main, {
      round: 10,
      top: ["M34 46L43 51", "M62 32L73 35", "M58 58L65 53", "M88 42L96 38"].map((d) =>
        stroke(d, 3.6, main.main)
      ),
    }),
  ],
  slab: ({ main, detail }) => {
    const [o, a, b] = [
      [5, 58],
      [50, 26],
      [68, -30],
    ];
    const at = on(o, a, b);
    return [
      box(o, a, b, 25, main, {
        top: [
          [0.2, 0.2],
          [0.55, 0.15],
          [0.35, 0.5],
          [0.75, 0.45],
          [0.2, 0.8],
          [0.6, 0.8],
        ].map(([u, v]) => oval(...at(u, v), 5, 3, detail.main)),
      }),
    ];
  },
};

const DETAILED = new Set(["fillet", "strips", "slab", "wrapped", "crumbled"]);

/** Anything with straight sides: cut from one box, wedge or fillet. */
export const block = {
  colors: { main: "yolk", detail: "wood" },
  settings: { form: "wedge", rind: false, holes: "few", texture: "none" },
  choices: {
    form: Object.keys(kinds),
    holes: ["none", "few", "many"],
    texture: ["none", "dots", "shine"],
  },
  uses: (key, { form, rind, texture }) =>
    ({
      detail:
        DETAILED.has(form) ||
        (form === "wedge" && rind) ||
        (form === "cubes" && texture !== "none"),
      texture: form === "cubes",
      rind: form === "wedge",
      holes: form === "wedge",
    })[key] ?? true,
  draw: (props) => kinds[props.form](props),
};
