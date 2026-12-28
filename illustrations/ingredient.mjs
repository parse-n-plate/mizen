import { ellipse, line, path, place } from "./geometry.mjs";
import { fill, fitter } from "./layers.mjs";
import { color } from "./palette.mjs";

/**
 * Whole ingredients come from three families. Each family draws one outline,
 * and everything else (shade, skin lines, center) is worked out from it, so
 * the details follow when the outline is stretched or dragged.
 *
 * An outline is 72 points, clockwise from the top. Point 36 is the bottom.
 */
const COUNT = 72;
const HANDLES = 12;

const bump = (value, center, spread) => Math.exp(-(((value - center) / spread) ** 2));

const outlines = {
  /** `fullness` 2 is an ellipse and higher is boxier. */
  round: ({ width, height, fullness, belly, waist, top, bottom, tipWidth }) =>
    Array.from({ length: COUNT }, (_, i) => {
      const angle = (i / COUNT) * Math.PI * 2;
      const fromTop = Math.min(angle, Math.PI * 2 - angle);
      const power = (value) => Math.sign(value) * Math.abs(value) ** (2 / fullness);
      const narrow = (1 - belly * Math.cos(angle)) * (1 - waist * bump(fromTop, 1, 0.42));
      return [
        (width / 2) * power(Math.sin(angle)) * narrow,
        (-height / 2) * power(Math.cos(angle)) -
          top * bump(fromTop, 0, tipWidth) +
          bottom * bump(fromTop, Math.PI, tipWidth),
      ];
    }),
  /** Runs from the tip at the bottom to the crown at the top. */
  long: ({ width, height, taper, bend }) =>
    Array.from({ length: COUNT }, (_, i) => {
      const side = i <= COUNT / 2 ? 1 : -1;
      const down = side > 0 ? i / (COUNT / 2) : (COUNT - i) / (COUNT / 2);
      // Closer points near the ends keep the caps round.
      const t = (1 - Math.cos(down * Math.PI)) / 2;
      const crown = Math.min(0.45, (width / height) * 0.5);
      const tip = Math.max(0.03, crown * (1 - taper));
      const cap = (distance, size) =>
        distance >= size ? 1 : Math.sqrt(1 - (1 - distance / size) ** 2);
      const half = (width / 2) * (1 - taper * t ** 1.15) * cap(t, crown) * cap(1 - t, tip);
      return [side * half + bend * (4 * t * (1 - t) - 0.5), (t - 0.5) * height];
    }),
};
outlines.half = outlines.round;

/** Dragged points move the outline around them, fading out toward the next one. */
function withNudges(outline, nudges) {
  if (!nudges?.length) return outline;
  const every = COUNT / HANDLES;
  const at = (i) => nudges[((i % HANDLES) + HANDLES) % HANDLES] ?? [0, 0];
  return outline.map(([x, y], i) => {
    const from = Math.floor(i / every);
    const t = (i % every) / every;
    const ease = t * t * (3 - 2 * t);
    const [a, b] = [at(from), at(from + 1)];
    return [x + a[0] + (b[0] - a[0]) * ease, y + a[1] + (b[1] - a[1]) * ease];
  });
}

/** A point at `down` (0 top, 1 bottom) and `across` (-1 left edge, 1 right edge). */
const within = (outline, across, down) => {
  const i = Math.round(down * (COUNT / 2));
  const right = outline[i];
  const left = outline[(COUNT - i) % COUNT];
  const mix = (across + 1) / 2;
  return [left[0] + (right[0] - left[0]) * mix, left[1] + (right[1] - left[1]) * mix];
};

const along = (outline, across, from, to) =>
  Array.from({ length: 9 }, (_, k) => within(outline, across, from + ((to - from) * k) / 8));

/** What grows out of the top, drawn around 0,0 at the point it attaches. */
const tops = {
  none: () => [],
  calyx: () => [
    fill(
      path(
        "M-4 -25Q0 -27 5 -24L5 -5Q17 -15 35 -11Q27 3 9 4Q19 11 21 21Q7 17 -1 9Q-11 19 -25 22Q-23 11 -13 4Q-31 3 -38 -10Q-19 -16 -5 -5Z"
      ),
      color.green.main
    ),
  ],
  stem: () => [fill(line("M0 4Q-1 -8 5 -17", 7, 8), color.brown.main)],
  leaf: () => [
    fill(line("M0 6Q-1 -8 5 -18", 6.5, 7.5), color.brown.main),
    fill(path("M3 -8C8 -26 26 -29 40 -24C36 -9 18 0 3 -8Z"), color.green.main, [
      fill(path("M3 -8Q20 -14 40 -24C36 -9 18 0 3 -8Z"), color.green.shade),
    ]),
  ],
  greenStem: () => [
    fill(line("M0 6Q0 -8 10 -18", 9, 6), color.green.shade),
    fill(ellipse(0, 1, 13, 6), color.green.main),
  ],
  fronds: () => [
    fill(line("M0 6Q-4 -14 -15 -30", 9), color.green.light),
    fill(line("M3 6Q12 -12 26 -22", 9), color.green.shade),
    fill(line("M1 6Q3 -18 6 -37", 9), color.green.main),
  ],
};
const BEHIND = new Set(["fronds"]);

const centers = {
  none: () => [],
  yolk: (at, size, tone) => [
    fill(at(ellipse(0, 0, size, size * 1.14)), tone.main, [
      fill(
        at(
          line(
            `M${size * 0.76} ${size * 0.35}Q${size * 0.6} ${size * 0.82} ${size * 0.02} ${size * 0.93}`,
            size * 0.24
          )
        ),
        tone.shade
      ),
    ]),
  ],
  pit: (at, size, tone) => [
    fill(at(ellipse(0, 0, size)), tone.shade, [
      fill(at(ellipse(-size * 0.22, -size * 0.2, size)), tone.main),
      fill(at(ellipse(-size * 0.35, -size * 0.38, size * 0.22, size * 0.15, -30)), tone.light),
    ]),
  ],
  segments: (at, size, tone) => [
    ...Array.from({ length: 8 }, (_, i) => {
      const wedge = path("M0 -5C-9 -17 -15 -29 -12 -36Q0 -44 12 -36C15 -29 9 -17 0 -5Z");
      const shape = place(wedge, 0, 0, size / 41, i * 45 + 22);
      return fill(at(shape), i > 1 && i < 5 ? tone.shade : tone.main);
    }),
  ],
};

export const ingredientTops = Object.keys(tops);
export const ingredientCenters = Object.keys(centers);

/** Starting values for each family. A catalog entry only lists what it changes. */
export const ingredientTemplates = {
  round: {
    color: "red",
    width: 118,
    height: 100,
    fullness: 2.3,
    belly: -0.14,
    waist: 0,
    top: 0,
    bottom: 0,
    tipWidth: 0.27,
    shade: 0,
    mark: 0.55,
    lines: 0,
    spots: 0,
    topper: "calyx",
    root: false,
    lean: 0,
  },
  long: {
    color: "orange",
    width: 42,
    height: 118,
    taper: 0.8,
    bend: 0,
    shade: 8,
    notches: 3,
    stripes: 0,
    cutEnd: false,
    topper: "fronds",
    lean: 43,
  },
  half: {
    color: "butter",
    rimColor: "butter",
    rim: 0,
    width: 79,
    height: 100,
    fullness: 1.95,
    belly: 0.12,
    waist: 0,
    top: 0,
    bottom: 0,
    tipWidth: 0.27,
    center: "yolk",
    centerColor: "yolk",
    centerSize: 23,
    centerDown: 0.55,
    lean: 14,
  },
};
export const ingredientFamilies = Object.keys(ingredientTemplates);

export const ingredientRanges = {
  width: [15, 160, 1],
  height: [40, 160, 1],
  fullness: [1.4, 4, 0.05],
  belly: [-0.35, 0.35, 0.01],
  waist: [0, 0.45, 0.01],
  top: [-22, 45, 1],
  bottom: [-22, 30, 1],
  tipWidth: [0.12, 0.5, 0.01],
  taper: [0, 1, 0.01],
  bend: [-40, 40, 1],
  shade: [0, 30, 1],
  mark: [0, 1, 0.01],
  lines: [0, 5, 1],
  spots: [0, 6, 1],
  notches: [0, 6, 1],
  stripes: [0, 3, 1],
  rim: [0, 14, 0.5],
  centerSize: [5, 48, 0.5],
  centerDown: [0.25, 0.75, 0.01],
  lean: [-90, 90, 1],
};

/** The cut face at the top of a long ingredient: where it sits and how wide it is. */
function cutFace(outline) {
  const [left, right] = [within(outline, -1, 0.3), within(outline, 1, 0.3)];
  const half = Math.hypot(right[0] - left[0], right[1] - left[1]) / 2;
  return [...within(outline, 0, 0.17), half];
}
const FACE = ellipse(0, 0, 0.98, 0.56);
const ROOT = path("M-14 -5Q0 1 14 -5L10 5Q0 8 -10 5Z");

function plan(spec) {
  const template = ingredientTemplates[spec.family];
  if (!template) throw new Error(`Unknown ingredient family "${spec.family}"`);
  const s = { ...template, ...spec };
  const base = outlines[s.family](s);
  const growth = (tops[s.topper] ?? tops.none)();
  const onTop = growth.map(({ shape }) => place(shape, ...base[0]));
  // Dragged points are left out here, or the whole drawing would shift under the pointer.
  const extras = [];
  if (s.cutEnd) extras.push(place(FACE, ...cutFace(base)));
  if (s.root) extras.push(place(ROOT, base[COUNT / 2][0], base[COUNT / 2][1] - 3));
  const { fit, scale } = fitter([base, ...onTop, ...extras], s.lean);
  const outline = withNudges(fit(base), s.nudges);
  return { s, growth, outline, scale };
}

/** Where the draggable points sit on the canvas. */
export function ingredientHandles(spec) {
  const { outline } = plan(spec);
  return Array.from({ length: HANDLES }, (_, i) => outline[(i * COUNT) / HANDLES]);
}

export function buildIngredient(spec) {
  const { s, growth, outline, scale } = plan(spec);
  const tone = color[s.color];
  const middle = within(outline, 0, 0.5);
  const shrink = (shape, by) =>
    shape.map(([x, y]) => {
      const length = Math.hypot(x - middle[0], y - middle[1]) || 1;
      const keep = Math.max(0, 1 - by / length);
      return [middle[0] + (x - middle[0]) * keep, middle[1] + (y - middle[1]) * keep];
    });

  const topper = growth.map((layer) => {
    const move = (shape) => place(shape, ...outline[0], scale, s.lean);
    return {
      ...layer,
      shape: move(layer.shape),
      inside: layer.inside.map((l) => ({ ...l, shape: move(l.shape) })),
    };
  });

  if (s.family === "half") {
    const rim = color[s.rimColor];
    const flesh = s.rim ? shrink(outline, s.rim * scale) : outline;
    const [x, y] = within(outline, 0, s.centerDown);
    const at = (shape) => place(shape, x, y, scale, s.lean);
    return [
      ...(s.rim ? [fill(outline, rim.main)] : []),
      fill(flesh, tone.main),
      ...centers[s.center](at, s.centerSize, color[s.centerColor]),
    ];
  }

  const inside = [];
  if (s.shade) {
    const by = s.shade * scale;
    inside.push(
      fill(
        outline.map(([x, y]) => [x - by, y - by * 0.35]),
        tone.main
      )
    );
  }
  for (let i = 0; i < (s.lines ?? 0); i++) {
    const across = s.lines === 1 ? -0.2 : -0.5 + (0.75 * i) / (s.lines - 1);
    inside.push(
      fill(
        line(along(outline, across, 0.24, 0.8), 4.4),
        tone[s.color === "cream" ? "deep" : "light"]
      )
    );
  }
  const spots = [
    [-0.45, 0.34],
    [0.15, 0.24],
    [0.3, 0.55],
    [-0.15, 0.6],
    [-0.55, 0.62],
    [0.1, 0.8],
  ];
  for (const [across, down] of spots.slice(0, s.spots ?? 0)) {
    inside.push(fill(ellipse(...within(outline, across, down), 4.4, 3, 20), tone.shade));
  }
  for (let i = 0; i < (s.notches ?? 0); i++) {
    const down = 0.3 + (0.5 * i) / Math.max(1, s.notches - 1);
    const [from, to] = i % 2 ? [0.2, 0.75] : [-0.75, -0.1];
    const ends = [within(outline, from, down), within(outline, to, down + 0.03)];
    inside.push(fill(line(ends, 4.6), i % 2 ? tone.deep : tone.shade));
  }
  for (let i = 0; i < (s.stripes ?? 0); i++) {
    const from = 0.34 + i * 0.12;
    inside.push(fill(line(along(outline, -0.45 + i * 0.35, from, from + 0.28), 4.4), tone.light));
  }
  if (s.mark) {
    // The mark follows the lower right edge, as it does on the original tomato.
    const edge = Array.from(
      { length: 11 },
      (_, k) => outline[Math.min(36, Math.round(18 + k * 2.6 * s.mark))]
    );
    const inset = edge.map(([x, y]) => [
      middle[0] + (x - middle[0]) * 0.83,
      middle[1] + (y - middle[1]) * 0.83,
    ]);
    inside.push(fill(line(inset, (5 + s.mark * 11) * Math.min(1, scale)), tone.shade));
  }

  const body = [fill(outline, s.shade ? tone.shade : tone.main, inside)];
  if (s.cutEnd) {
    const [x, y, half] = cutFace(outline);
    const face = (shape) => place(shape, x, y, half, s.lean);
    body.push(
      fill(face(FACE), tone.light),
      fill(face(ellipse(0, 0, 0.76, 0.4)), color.butter.light),
      ...[-0.36, 0, 0.36].map((dx) => fill(face(ellipse(dx, 0, 0.07, 0.15, dx * 60)), tone.light))
    );
  }
  if (s.root) {
    const [x, y] = outline[COUNT / 2];
    body.push(fill(place(ROOT, x, y - 3 * scale, scale, s.lean), color.butter.deep));
  }
  return BEHIND.has(s.topper) ? [...topper, ...body] : [...body, ...topper];
}
