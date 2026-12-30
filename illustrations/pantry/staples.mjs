import { area, ball, fill, line, oval, path, place, stroke } from "./shared.mjs";

/** The outline around a set of points, for turning a flat face into a solid loaf. */
const wrap = (points) => {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) =>
    list.reduce((kept, p) => {
      const turnsIn = () => {
        const [a, b] = kept.slice(-2);
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= 0;
      };
      while (kept.length > 1 && turnsIn()) kept.pop();
      return [...kept, p];
    }, []);
  return [...half(sorted).slice(0, -1), ...half(sorted.reverse()).slice(0, -1)];
};

const sesame = (paint) =>
  [
    [40, 34, -30],
    [66, 24, 0],
    [88, 38, 26],
  ].map(([x, y, turn]) => oval(x, y, 5.4, 3.2, paint, [], turn));

/** Bread, meat, cheese and seafood with an outline of their own. */
export const staples = {
  loaf: {
    colors: { crust: "tan", crumb: "shell" },
    draw: ({ crust, crumb }) => {
      const face = path(
        "M6 62C2 44 18 36 38 36C58 36 74 44 70 62C69 69 65 70 65 76L65 102C65 109 60 111 38 111C16 111 11 109 11 102L11 76C11 70 7 69 6 62Z"
      );
      const back = face.map(([x, y]) => [x + 52, y - 15]);
      const cutFace = face.map(([x, y]) => [38 + (x - 38) * 0.84, 73 + (y - 73) * 0.87]);
      return [
        fill(wrap([...face, ...back]), crust.main, [
          area("M66 66C84 62 110 54 128 46L128 130L50 130Z", crust.shade),
          ...["M56 30Q68 34 74 46", "M78 24Q90 28 95 40"].map((d) =>
            stroke(d, 7.5, crust.light, 5)
          ),
        ]),
        fill(face, crust.deep),
        fill(cutFace, crumb.main, [
          area("M58 20C62 60 56 94 8 102L8 120L80 120L80 20Z", crumb.shade),
          ...[
            [28, 58, 4.4],
            [46, 66, 3.2],
            [32, 82, 3],
          ].map(([x, y, r]) => oval(x, y, r * 1.2, r, crumb.deep)),
        ]),
      ];
    },
  },

  breadSlice: {
    colors: { crust: "brown", crumb: "shell" },
    draw: ({ crust, crumb }) => {
      const shape = path(
        "M8 44C2 20 30 10 64 10C98 10 126 20 120 44C119 54 110 56 110 64L110 104C110 114 104 116 64 116C24 116 18 114 18 104L18 64C18 56 9 54 8 44Z"
      );
      const inner = shape.map(([x, y]) => [64 + (x - 64) * 0.86, 62 + (y - 63) * 0.84]);
      return [
        fill(shape, crust.main, [area("M108 0L112 128L130 128L130 0Z", crust.shade)]),
        fill(inner, crumb.main, [
          area("M98 0C104 60 96 96 20 104L20 128L130 128L130 0Z", crumb.shade),
          ...[
            [46, 46],
            [72, 40],
            [58, 74],
          ].map(([x, y]) => oval(x, y, 5, 3.8, crumb.shade)),
        ]),
      ];
    },
  },

  baguette: {
    colors: { crust: "tan", cuts: "shell" },
    turn: () => 46,
    draw: ({ crust, cuts }) => [
      fill(line("M64 24C60 50 60 80 64 106", 40, 30), crust.shade, [
        fill(line("M58 18C53 50 53 80 58 108", 36, 28), crust.main),
        ...[34, 59, 84].map((y) => stroke(`M51 ${y + 7}Q59 ${y + 4} 67 ${y - 6}`, 8, cuts.main, 5)),
      ]),
    ],
  },

  bun: {
    colors: { crust: "wood", seeds: "butter" },
    draw: ({ crust, seeds }) => [
      area(
        "M10 74L118 74C122 90 116 104 100 106C78 109 50 109 28 106C12 104 6 90 10 74Z",
        crust.main,
        [
          area("M96 70C98 90 80 104 50 112L130 112L130 70Z", crust.shade),
          area("M4 70L124 70L124 82C90 88 40 88 4 82Z", crust.deep),
        ]
      ),
      area("M5 68C2 36 28 18 64 18C102 18 126 36 123 68C121 82 7 82 5 68Z", crust.main, [
        area("M98 14C112 44 98 66 30 82L130 86L130 14Z", crust.shade),
        stroke("M17 60Q17 45 28 36", 6.5, crust.light),
        ...sesame(seeds.light),
      ]),
    ],
  },

  dough: {
    colors: { dough: "shell", flour: "cream" },
    draw: ({ dough: c, flour }) => [
      oval(64, 98, 62, 15, flour.shade, [oval(60, 95, 60, 13, flour.main)]),
      area(
        "M16 78C12 46 36 24 66 24C96 24 116 48 112 78C110 98 92 102 64 102C36 102 18 98 16 78Z",
        c.main,
        [
          area("M90 14C104 56 90 88 16 94L16 110L130 110L130 14Z", c.shade),
          stroke("M28 66Q29 48 44 40", 7, c.light),
          stroke("M62 44Q74 50 84 46", 5, c.shade),
        ]
      ),
    ],
  },

  flatbread: {
    colors: { bread: "shell", spots: "tan" },
    settings: { form: "plain" },
    choices: { form: ["plain", "chips"] },
    draw: ({ form, bread, spots }) => {
      const edge = path(
        "M4 62C4 40 24 24 52 20C82 16 110 26 121 46C128 62 118 84 98 95C76 106 44 106 24 94C10 86 4 76 4 62Z"
      );
      return [
        fill(
          edge.map(([x, y]) => [x, y + 8]),
          bread.deep
        ),
        fill(edge, bread.shade, [
          fill(
            edge.map(([x, y]) => [x - 5, y - 4]),
            bread.main
          ),
          ...(form === "chips"
            ? [
                [36, 44, 11, 20],
                [70, 34, 7, -10],
                [93, 54, 12, 35],
                [58, 63, 6.4, 0],
                [28, 74, 7.6, -30],
                [72, 86, 11.5, 12],
              ].flatMap(([x, y, r, turn]) => [
                oval(
                  x,
                  y,
                  r,
                  r * 0.76,
                  spots.shade,
                  [oval(x - 2, y - 2, r, r * 0.72, spots.main, [], turn)],
                  turn
                ),
              ])
            : [
                [40, 44, 11, 7, 20],
                [84, 52, 7, 4.6, -30],
                [62, 80, 13, 7, -8],
                [28, 70, 5, 3.4, 0],
              ].map(([x, y, rx, ry, turn]) => oval(x, y, rx, ry, spots.light, [], turn))),
        ]),
      ];
    },
  },

  chickenBreast: {
    colors: { meat: "pink", fat: "shell" },
    draw: ({ meat, fat }) => [
      area(
        "M7 50C8 30 30 18 56 20C76 21 90 32 102 48C114 64 126 82 121 96C115 108 96 104 78 102C56 104 34 104 20 90C9 80 6 66 7 50Z",
        meat.shade,
        [
          area(
            "M2 44C4 24 28 12 54 14C74 16 88 28 98 44C108 60 118 74 114 86C106 96 92 92 74 91C52 93 30 94 16 80C5 70 1 58 2 44Z",
            meat.main
          ),
          stroke("M30 82C48 74 58 60 62 40", 6, meat.shade, 3),
          stroke("M74 34C86 46 94 60 98 74", 5, fat.main, 3),
          stroke("M20 50Q22 36 38 30", 7.5, meat.light),
          area("M96 82C108 80 122 82 124 90L124 110L102 108C96 100 94 90 96 82Z", fat.main),
        ]
      ),
    ],
  },

  sausages: {
    colors: { meat: "wood" },
    draw: ({ meat: c }) =>
      [
        ["M20 62C40 76 76 66 104 24", -1],
        ["M26 98C52 108 92 96 116 60", 0],
      ].flatMap(([d]) => {
        const [first, ...rest] = [line(d, 30)];
        const [x, y] = d
          .match(/M(\S+) (\S+)C/)
          .slice(1)
          .map(Number);
        const [ex, ey] = d
          .match(/(\S+) (\S+)$/)
          .slice(1)
          .map(Number);
        return [
          stroke(`M${x - 8} ${y - 4}L${x - 20} ${y - 10}`, 7, c.deep, 9),
          stroke(`M${ex + 4} ${ey - 8}L${ex + 9} ${ey - 21}`, 7, c.deep, 9),
          fill(first, c.shade, [
            fill(
              line(d, 24).map(([px, py]) => [px - 3, py - 4]),
              c.main
            ),
            stroke(`M${x + 12} ${y - 1}Q${x + 28} ${y + 4} ${x + 42} ${y - 1}`, 5, c.light),
          ]),
          ...rest,
        ];
      }),
  },

  salami: {
    colors: { meat: "red", fat: "shell" },
    draw: ({ meat: c, fat }) =>
      [
        [86, 42, 38],
        [38, 52, 36],
        [74, 86, 40],
      ].flatMap(([x, y, r], i) => [
        oval(x, y, r, r * 0.94, c.deep, [oval(x - 1, y - 2.5, r - 3, r * 0.94 - 3, c.shade)]),
        ...[
          [-0.42, -0.34, 5.6],
          [0.1, -0.52, 3.4],
          [0.48, -0.1, 5],
          [-0.06, 0.02, 3.8],
          [-0.5, 0.26, 3.2],
          [0.16, 0.48, 5.8],
          [0.58, 0.36, 2.8],
        ].map(([u, v, size]) => {
          const a = i * 1.9;
          const [across, down] = [
            u * Math.cos(a) - v * Math.sin(a),
            u * Math.sin(a) + v * Math.cos(a),
          ];
          return oval(x + across * r, y + down * r * 0.94, size, size * 0.8, fat.main, [], i * 40);
        }),
      ]),
  },

  clams: {
    colors: { shell: "steel", inside: "charcoal" },
    draw: ({ shell: c, inside }) => {
      const one = (x, y, size, turn) => {
        const at = (shape) => place(shape, x, y, size, turn);
        const fan = path(
          "M0 34C-14 34 -48 12 -46 -10C-42 -34 -20 -42 0 -42C20 -42 42 -34 46 -10C48 12 14 34 0 34Z"
        );
        return [
          fill(at(fan.map(([px, py]) => [px + 3, py + 8])), inside.main),
          fill(at(fan), c.light, [
            fill(at(path("M22 -60C34 -10 20 20 -10 50L70 50L70 -60Z")), c.main),
            ...["M-4 30C-20 14 -30 -6 -30 -24", "M0 28L0 -30", "M4 30C20 14 30 -6 30 -24"].map(
              (d) => fill(at(line(d, 4.6)), c.shade)
            ),
          ]),
        ];
      };
      return [...one(84, 42, 0.86, 18), ...one(46, 82, 1, -14)];
    },
  },

  scallops: {
    colors: { meat: "shell", sear: "tan" },
    draw: ({ meat: c, sear }) =>
      [
        [66, 34],
        [34, 74],
        [94, 78],
      ].flatMap(([x, y]) => [
        area(
          `M${x - 31} ${y}L${x - 30} ${y + 22}C${x - 26} ${y + 42} ${x + 26} ${y + 42} ${x + 30} ${y + 22}L${x + 31} ${y}Z`,
          c.main,
          [area(`M${x + 10} ${y}L${x} ${y + 50}L${x + 40} ${y + 50}L${x + 40} ${y}Z`, c.shade)]
        ),
        oval(x, y, 31, 19, c.light),
        oval(x - 1, y - 0.5, 24, 13.5, sear.light),
      ]),
  },

  mozzarella: {
    colors: { cheese: "cream", wrap: "sky", label: "green" },
    draw: ({ cheese: c, wrap: film, label }) => [
      area(
        "M40 26C30 20 24 10 28 4C40 8 52 6 64 4C76 6 88 8 100 4C104 10 98 20 88 26L80 40L48 40Z",
        film.light,
        [area("M72 0L70 44L110 44L110 0Z", film.main)]
      ),
      area(
        "M64 22C98 22 122 46 120 78C118 108 94 124 64 124C34 124 10 108 8 78C6 46 30 22 64 22Z",
        film.main,
        [
          area("M94 20C112 60 96 104 40 122L60 134L130 130L130 20Z", film.shade),
          ball(64, 76, 45, c, 40),
          area("M0 78C40 92 88 92 128 78L128 100C88 114 40 114 0 100Z", label.main, [
            area("M92 70L84 120L132 120L132 70Z", label.shade),
          ]),
          stroke("M20 62Q24 44 42 36", 7, film.light),
        ]
      ),
      stroke("M46 27Q64 33 82 27", 10, label.main),
    ],
  },
};
