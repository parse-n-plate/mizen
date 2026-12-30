import { color, fill, line, lobes, path, place, stroke } from "./shared.mjs";

/** Leaf outlines, pointing up from where the leaf joins its stem. */
const outlines = {
  oval: path(
    "M0 2C-8 -6 -35 -20 -34 -52C-32 -76 -12 -88 1 -97C14 -86 34 -74 33 -50C33 -20 9 -6 0 2Z"
  ),
  long: path(
    "M0 2C-9 -8 -20 -26 -19 -54C-18 -80 -7 -94 1 -102C9 -92 19 -78 18 -52C18 -26 9 -8 0 2Z"
  ),
  round: lobes(0, -44, 38, 42, 5, 0.07, 0.4),
  ruffled: lobes(0, -48, 32, 46, 8, 0.17, 0.3),
  toothed: path(
    "M0 2C-8 -4 -26 -10 -27 -22Q-37 -28 -32 -40Q-39 -49 -30 -57Q-32 -68 -21 -72Q-19 -84 -8 -86Q-4 -96 2 -100Q6 -93 11 -87Q21 -84 22 -73Q33 -68 30 -57Q39 -49 32 -39Q36 -27 26 -21C24 -10 8 -4 0 2Z"
  ),
  lobed: path(
    "M0 2C-5 -8 -7 -14 -17 -15C-30 -15 -30 -29 -18 -31C-12 -32 -11 -36 -16 -38C-37 -39 -38 -59 -20 -61C-15 -62 -17 -66 -21 -70C-27 -88 -10 -101 1 -101C15 -101 27 -87 21 -70C18 -66 17 -62 22 -61C38 -58 36 -40 17 -39C12 -37 13 -33 19 -31C30 -28 29 -15 17 -15C8 -14 5 -8 0 2Z"
  ),
};

/** Three small scalloped leaves on one stalk, which is what tells parsley from a round herb. */
const parted = (at, c) => {
  const leaflet = (x, y, turn, paint) => {
    const inner = (shape) => at(place(shape, x, y, 1, turn));
    return fill(
      inner(
        path(
          "M0 4C-8 -4 -24 -6 -25 -18C-26 -27 -20 -30 -15 -29C-20 -39 -13 -47 -6 -44C-5 -52 6 -53 8 -44C16 -47 21 -38 16 -29C22 -30 27 -25 25 -17C23 -6 8 -4 0 4Z"
        )
      ),
      paint,
      [fill(inner(line("M0 6L0 -22", 3.4, 2)), c.light)]
    );
  };
  return [
    fill(at(line("M0 6L0 -50", 5)), c.light),
    leaflet(-4, -26, -66, c.main),
    leaflet(4, -26, 66, c.shade),
    leaflet(0, -48, 0, c.main),
  ];
};

const blade = (form, at, c, rib) =>
  form === "parted"
    ? parted(at, c)
    : [
        fill(at(outlines[form]), c.main, [
          fill(at(path("M0 10L1 -110L60 -110L60 10Z")), c.shade),
          fill(at(line("M0 6L0 -66", 5, 2.6)), rib.light),
        ]),
      ];

const layouts = {
  one: [[64, 90, 14, 1]],
  two: [
    [70, 88, 38, 0.82],
    [58, 90, -20, 1],
  ],
  three: [
    [56, 90, -46, 0.82],
    [72, 90, 44, 0.76],
    [64, 92, -2, 1],
  ],
};

/** One, two or three big leaves. Every leafy green and most herbs are a form of this. */
export const leaves = {
  colors: { leaf: "green", rib: "green" },
  settings: { form: "oval", show: "three" },
  choices: { form: [...Object.keys(outlines), "parted"], show: Object.keys(layouts) },
  uses: (key, { form }) => key !== "rib" || form !== "parted",
  draw: ({ form, show, leaf: c, rib }) =>
    layouts[show].flatMap(([x, y, turn, size]) => {
      const at = (shape) => place(shape, x, y, size, turn);
      const a = (turn * Math.PI) / 180;
      const [dx, dy] = [Math.sin(a), Math.cos(a)];
      const paint = form === "parted" ? c : rib;
      return [
        stroke(
          `M${x + dx * 6} ${y - dy * 6}Q${x - dx * 6} ${y + dy * 10} ${64 + (x - 64) * 0.6 - dx * 12} ${y + 32}`,
          6.5,
          paint === color.green ? color.green.light : paint.light
        ),
        ...blade(form, at, c, rib),
      ];
    }),
};
