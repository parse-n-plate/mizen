import {
  area,
  ball,
  color,
  ellipse,
  fill,
  line,
  oval,
  path,
  place,
  seeded,
  stroke,
} from "./shared.mjs";

const kinds = {
  corn: (c, husk) => {
    // Real kernels are never the same size and their rows drift, so nothing here lines up.
    const random = seeded(9);
    const kernels = [-24, -11, 2, 15, 27].flatMap((dx, col) =>
      Array.from({ length: 10 }, (_, row) => {
        const y = 11 + row * 11 + random() * 6 + (col % 2) * 4;
        const x = 64 + dx * (0.72 + 0.32 * Math.sin((y / 118) * Math.PI)) + random() * 4 - 2;
        return oval(
          x,
          y,
          5.4 + random() * 2.2,
          4.6 + random() * 1.6,
          random() < 0.3 || col === 4 ? c.main : c.light,
          [],
          random() * 30 - 15
        );
      })
    );
    return [
      area(
        "M64 4C84 6 93 34 91 64C90 92 80 112 64 114C48 112 38 92 37 64C35 34 44 6 64 4Z",
        c.shade,
        kernels
      ),
      area("M58 122C34 116 20 90 24 46C38 58 50 78 60 122Z", husk.light),
      area("M70 122C94 116 108 90 104 46C90 58 78 78 68 122Z", husk.shade),
      area("M64 126C46 120 36 98 40 68C54 78 62 96 66 124Z", husk.main),
      area("M64 126C80 120 92 98 88 70C76 80 68 96 62 124Z", husk.main, [
        area("M92 66C84 96 76 112 62 128L100 128Z", husk.shade),
      ]),
    ];
  },
  open: (c, seed) => {
    // A slight curve, since a straight pod looks like a leaf.
    const curve = (y) => 9 * ((y - 64) / 70) ** 2 - 4;
    const bent = (d, paint, inside) =>
      fill(
        path(d).map(([x, y]) => [x + curve(y), y]),
        paint,
        inside
      );
    return [
      stroke("M69 -4C69 -10 72 -14 77 -16", 7, c.shade),
      bent(
        "M64 -8C86 10 95 38 94 66C93 96 82 120 64 136C46 120 35 96 34 66C33 38 42 10 64 -8Z",
        c.main,
        [bent("M66 -14C88 40 88 90 62 142L128 142L128 -14Z", c.shade)]
      ),
      bent(
        "M64 7C78 24 83 44 82 66C81 90 75 108 64 121C53 108 47 90 46 66C45 44 50 24 64 7Z",
        c.deep
      ),
      ...[
        [64, 26, 9],
        [63, 45, 13],
        [65, 68, 15],
        [63, 91, 13],
        [64, 109, 8.5],
      ].flatMap(([x, y, r]) =>
        ball(x + curve(y), y, r, { ...seed, main: seed.light, shade: seed.main })
      ),
    ];
  },
  beans: (c) =>
    [
      ["M34 24C26 52 30 84 46 110", c.shade],
      ["M96 20C104 50 98 82 80 112", c.main],
      ["M62 12C74 42 74 80 62 118", c.light],
    ].flatMap(([d, paint], i) => {
      const [x, y] = d
        .match(/M(\S+) (\S+)C/)
        .slice(1)
        .map(Number);
      return [
        stroke(`M${x} ${y}L${x + [3, -3, -3][i]} ${y - 13}`, 6, color.forest.main),
        fill(line(d, 22, 14), paint, [stroke(d, 3.6, i === 1 ? c.light : c.main, 2)]),
      ];
    }),
  bumps: (c) =>
    [
      [93, 62, 15, 0.92, { main: c.shade, bean: c.main, dark: c.deep }],
      [36, 64, 9, 1, { main: c.main, bean: c.light, dark: c.shade }],
    ].flatMap(([x, y, turn, size, paint]) => {
      const at = (shape) => place(shape, x, y, size, turn);
      const hull = path(
        "M1 -62C7 -55 21 -50 22 -36C23 -28 18 -24 19 -18C28 -10 28 8 20 16C20 22 23 28 20 38C16 48 7 50 1 60C-6 51 -17 47 -20 37C-22 27 -19 22 -20 16C-28 7 -28 -10 -19 -18C-18 -24 -22 -28 -21 -36C-20 -50 -6 -54 1 -62Z"
      );
      return [
        fill(at(line("M1 -58L5 -72", 6)), color.forest.main),
        fill(at(hull), paint.main, [
          fill(at(path("M12 -70C16 -30 18 20 -6 64L40 64L40 -70Z")), paint.dark),
          fill(at(ellipse(-1, -36, 11.5, 11, 0)), paint.bean),
          fill(at(ellipse(-1, 0, 14.5, 13.5, 0)), paint.bean),
          fill(at(ellipse(0, 33, 10.5, 10.5, 0)), paint.bean),
        ]),
      ];
    }),
};

/** Seeds in a shell, or a cob in its husk. */
export const pod = {
  colors: { main: "green", second: "green" },
  settings: { form: "corn" },
  choices: { form: Object.keys(kinds) },
  uses: (key, { form }) => key !== "second" || form === "corn" || form === "open",
  turn: ({ form }) => ({ corn: 32, open: 48, beans: 18 })[form] ?? 0,
  draw: ({ form, main, second }) => kinds[form](main, second),
};
