import { ellipse, line, path, place, smooth } from "./geometry.mjs";
import { amountRange, fill, fitter, several, shaded } from "./layers.mjs";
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

/** Slow, uneven swells, so a shape does not look like a perfect ellipse. */
const swell = (angle) =>
  0.5 * Math.sin(2 * angle + 0.9) +
  0.4 * Math.sin(3 * angle + 2.4) +
  0.2 * Math.sin(5 * angle + 0.6);

/** A curved mark that is fullest in the middle and thins toward its ends. */
const crescent = (spine, width) => {
  const last = spine.length - 1;
  const side = (sign) =>
    spine.map(([x, y], i) => {
      const [a, b] = [spine[Math.max(0, i - 1)], spine[Math.min(last, i + 1)]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const t = i / last;
      const half =
        (width / 2) *
        Math.sqrt(1 - Math.abs(2 * t - 1) ** 5) *
        (0.75 + 0.25 * Math.sin(Math.PI * t));
      return [
        x - (sign * half * (b[1] - a[1])) / length,
        y + (sign * half * (b[0] - a[0])) / length,
      ];
    });
  return smooth([...side(1), ...side(-1).reverse()]);
};

const outlines = {
  /** `fullness` 2 is an ellipse and higher is boxier. */
  round: ({ width, height, fullness, belly, waist, top, bottom, tipWidth, wobble }) =>
    Array.from({ length: COUNT }, (_, i) => {
      const angle = (i / COUNT) * Math.PI * 2;
      const fromTop = Math.min(angle, Math.PI * 2 - angle);
      const power = (value) => Math.sign(value) * Math.abs(value) ** (2 / fullness);
      const narrow = (1 - belly * Math.cos(angle)) * (1 - waist * bump(fromTop, 1, 0.42));
      const uneven = 1 + wobble * swell(angle);
      return [
        (width / 2) * power(Math.sin(angle)) * narrow * uneven,
        (-height / 2) * power(Math.cos(angle)) * uneven -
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
    fill(line("M0 6Q-1 -3 3 -11", 6.5, 7.5), color.brown.main),
    fill(path("M2 -4C7 -22 25 -25 39 -20C35 -5 17 4 2 -4Z"), color.green.main, [
      fill(path("M2 -4Q19 -10 39 -20C35 -5 17 4 2 -4Z"), color.green.shade),
    ]),
  ],
  greenStem: () => [
    fill(
      path(
        "M-13 7C-14 -1 -8 -6 -3 -8C-2 -15 3 -23 13 -28C17 -30 21 -25 18 -22C10 -17 6 -13 5 -7C11 -5 14 0 13 7C9 4 6 5 4 9C1 5 -2 5 -4 9C-6 5 -10 4 -13 7Z"
      ),
      color.green.main
    ),
  ],
  fronds: () => [
    fill(
      path(
        "M-7 8C-8 -6 -14 -16 -20 -25C-23 -31 -15 -35 -11 -30C-7 -25 -4 -20 -2 -14C-2 -22 -1 -31 2 -38C5 -44 13 -41 12 -35C11 -28 9 -21 8 -14C12 -19 17 -23 23 -26C29 -28 33 -21 28 -17C19 -11 11 -4 8 8Z"
      ),
      color.green.main
    ),
  ],
};
const BEHIND = new Set(["fronds"]);

const centers = {
  none: () => [],
  yolk: (at, size, tone) => [
    fill(at(ellipse(0, 0, size, size * 1.14)), tone.main, [
      fill(
        at(
          crescent(
            path(
              `M${size * 0.74} ${size * 0.28}Q${size * 0.62} ${size * 0.76} ${size * 0.04} ${size * 0.88}`
            ).filter((_, i) => i % 2 === 0),
            size * 0.32
          )
        ),
        tone.shade
      ),
    ]),
  ],
  pit: (at, size, tone) => {
    const round = (cx, cy, r) =>
      Array.from({ length: 48 }, (_, i) => {
        const angle = (i / 48) * Math.PI * 2;
        const reach = r * (1 + 0.07 * swell(angle + 1.2));
        return [cx + Math.sin(angle) * reach, cy - Math.cos(angle) * reach * 1.06];
      });
    return [
      fill(at(round(0, 0, size)), tone.shade, [
        fill(at(round(-size * 0.2, -size * 0.18, size)), tone.main),
        fill(at(ellipse(-size * 0.35, -size * 0.38, size * 0.22, size * 0.15, -30)), tone.light),
      ]),
    ];
  },
  segments: (at, size, tone) => {
    // Uneven slices around a core that sits slightly off center, as in real fruit.
    const slices = [62, 55, 66, 56, 64, 57];
    const core = [-size * 0.05, size * 0.04];
    let from = -14;
    return slices.map((sweep, i) => {
      const [start, end] = [from + 4, from + sweep - 4];
      from += sweep;
      const point = (degrees, reach) => {
        const a = (degrees * Math.PI) / 180;
        const r = size * reach;
        return [core[0] * (1 - reach) + Math.sin(a) * r, core[1] * (1 - reach) - Math.cos(a) * r];
      };
      const middle = (start + end) / 2;
      const outer = [0.97, 0.94, 0.98, 0.94, 0.97, 0.95][i];
      const shape = smooth([
        point(middle, 0.13),
        point(start + 3, 0.4),
        point(start, outer - 0.14),
        point(start + 5, outer - 0.03),
        point(middle, outer),
        point(end - 5, outer - 0.03),
        point(end, outer - 0.14),
        point(end - 3, 0.4),
      ]);
      return fill(at(shape), tone.main);
    });
  },
};

export const ingredientTops = Object.keys(tops);
export const ingredientCenters = Object.keys(centers);

/** Starting values for each family. A catalog entry only lists what it changes. */
export const ingredientTemplates = {
  round: {
    color: "red",
    width: 118,
    height: 100,
    fullness: 2.15,
    belly: -0.14,
    waist: 0,
    top: 0,
    bottom: 0,
    tipWidth: 0.27,
    wobble: 0,
    shade: 0,
    mark: 0.55,
    shine: 0.5,
    lines: 0,
    spots: 0,
    topper: "calyx",
    root: false,
    amount: 1,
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
    amount: 1,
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
    wobble: 0,
    center: "yolk",
    centerColor: "yolk",
    centerSize: 23,
    centerDown: 0.55,
    shade: 0,
    amount: 1,
    lean: 14,
  },
};
/** Ingredients that other drawings are also made from. */
export const commonIngredients = {
  carrot: { width: 58, height: 104, taper: 0.7, bend: 6, notches: 2, lean: 40 },
  egg: {
    family: "round",
    color: "shell",
    width: 79,
    fullness: 1.95,
    belly: 0.12,
    shade: 13,
    mark: 0,
    shine: 0,
    topper: "none",
    lean: 6,
  },
  potato: {
    family: "round",
    color: "tan",
    width: 78,
    height: 116,
    belly: 0.06,
    wobble: 0.08,
    shade: 9,
    mark: 0,
    spots: 3,
    topper: "none",
    lean: 58,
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
  wobble: [0, 0.12, 0.01],
  taper: [0, 1, 0.01],
  bend: [-40, 40, 1],
  shade: [0, 30, 1],
  mark: [0, 1, 0.01],
  shine: [0, 1, 0.01],
  lines: [0, 5, 1],
  spots: [0, 3, 1],
  notches: [0, 6, 1],
  stripes: [0, 3, 1],
  rim: [0, 14, 0.5],
  centerSize: [5, 48, 0.5],
  centerDown: [0.25, 0.75, 0.01],
  amount: amountRange,
  lean: [-90, 90, 1],
};

/** The cut face at the top of a long ingredient: where it sits and how wide it is. */
function cutFace(outline) {
  const [left, right] = [within(outline, -1, 0.3), within(outline, 1, 0.3)];
  const half = Math.hypot(right[0] - left[0], right[1] - left[1]) / 2;
  return [...within(outline, 0, 0.17), half];
}
const FACE = ellipse(0, 0, 1, 0.66);
/** Short, uneven rootlets. They sit behind the body. */
const ROOT = path(
  "M-12 -8C-12 -2 -13 2 -15 5C-12 7 -9 4 -7 1C-7 5 -7 8 -5 10C-2 9 -2 5 -1 2C1 5 2 9 5 9C7 7 5 4 5 1C8 4 11 6 14 4C12 1 12 -3 12 -8Z"
);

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
  if (s.root) extras.push(place(ROOT, base[COUNT / 2][0], base[COUNT / 2][1] - 1));
  const { fit, scale } = fitter([base, ...onTop, ...extras], s.lean);
  const outline = withNudges(fit(base), s.nudges);
  return { s, growth, outline, scale };
}

/** Where the draggable points sit on the canvas. */
export function ingredientHandles(spec) {
  if (spec.amount > 1) return [];
  const { outline } = plan(spec);
  return Array.from({ length: HANDLES }, (_, i) => outline[(i * COUNT) / HANDLES]);
}

export const buildIngredient = (spec) =>
  several(buildOne(spec), spec.amount, spec.lean ?? ingredientTemplates[spec.family]?.lean);

function buildOne(spec) {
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

  /** The outline moved toward the light, which leaves a shaded edge. */
  const lit = (shape) => shape.map(([x, y]) => [x - s.shade * scale, y - s.shade * scale * 0.35]);

  /** A short curve on the side the light comes from, wherever the outline is turned. */
  const highlight = (reach, by, width, paint) => {
    const lit = ([x, y]) => {
      const [dx, dy] = [x - middle[0], y - middle[1]];
      return (-0.93 * dx - 0.37 * dy) / Math.hypot(dx, dy);
    };
    const start = outline.reduce(
      (best, point, i) => (lit(point) > lit(outline[best]) ? i : best),
      0
    );
    const spine = Array.from({ length: reach + 1 }, (_, k) => {
      const [x, y] = outline[(start - Math.round(reach / 2) + k + COUNT) % COUNT];
      return [middle[0] + (x - middle[0]) * by, middle[1] + (y - middle[1]) * by];
    });
    return fill(crescent(spine, width * Math.min(1, scale)), paint);
  };

  if (s.family === "half") {
    const rim = color[s.rimColor];
    const flesh = s.rim ? shrink(outline, s.rim * scale) : outline;
    const [x, y] = within(outline, 0, s.centerDown);
    const at = (shape) => place(shape, x, y, scale, s.lean);
    if (s.center === "segments") {
      // The shadow falls across the whole cut face, slices included.
      const [across, down] = [0, 1].map((axis) => {
        const values = outline.map((point) => point[axis]);
        return (Math.max(...values) - Math.min(...values)) / 2;
      });
      const shadow = path(
        "M1.1 -.5C.75 -.32 .4 -.08 .16 .2C-.04 .44 -.14 .7 -.18 1.1L1.4 1.3Z"
      ).map(([px, py]) => [middle[0] + px * across, middle[1] + py * down]);
      return shaded(
        [
          ...(s.rim ? [fill(outline, rim.main)] : []),
          fill(flesh, tone.main),
          highlight(15, 0.87, 7, color.shell.light),
          ...centers.segments(at, s.centerSize, color[s.centerColor]),
        ],
        [shadow]
      );
    }
    return [
      ...(s.rim ? [fill(outline, rim.main)] : []),
      fill(flesh, s.shade ? tone.shade : tone.main, s.shade ? [fill(lit(flesh), tone.main)] : []),
      ...centers[s.center](at, s.centerSize, color[s.centerColor]),
    ];
  }

  const inside = [];
  if (s.shade) {
    inside.push(fill(lit(outline), tone.main));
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
    [-0.4, 0.36],
    [0.12, 0.42],
    [-0.22, 0.64],
  ];
  for (const [across, down] of spots.slice(0, s.spots ?? 0)) {
    inside.push(fill(ellipse(...within(outline, across, down), 4.8, 3.4, 20), tone.shade));
  }
  for (let i = 0; i < (s.notches ?? 0); i++) {
    const down = 0.3 + (0.3 * i) / Math.max(1, s.notches - 1);
    const [from, to] = i % 2 ? [0.2, 0.75] : [-0.75, -0.1];
    const ends = [within(outline, from, down), within(outline, to, down + 0.03)];
    inside.push(fill(line(ends, 4.6), i % 2 ? tone.deep : tone.shade));
  }
  for (let i = 0; i < (s.stripes ?? 0); i++) {
    const from = 0.34 + i * 0.12;
    inside.push(fill(line(along(outline, -0.45 + i * 0.35, from, from + 0.28), 4.4), tone.light));
  }
  if (s.mark) {
    const inset = (points, by) =>
      points.map((i) =>
        outline[i].map((value, axis) => middle[axis] + (value - middle[axis]) * by)
      );
    // The mark follows the lower right edge, as it does on the original tomato.
    const edge = Array.from({ length: 11 }, (_, k) =>
      Math.min(36, Math.round(18 + k * 2.6 * s.mark))
    );
    inside.push(
      fill(crescent(inset(edge, 0.83), (6 + s.mark * 14) * Math.min(1, scale)), tone.shade)
    );
  }

  if (s.shine) {
    inside.push(highlight(Math.round(4 + s.shine * 8), 0.78, 6 + s.shine * 8, tone.light));
  }

  const body = [fill(outline, s.shade ? tone.shade : tone.main, inside)];
  if (s.cutEnd) {
    const [x, y, half] = cutFace(outline);
    const face = (shape) => place(shape, x, y, half, s.lean);
    body.push(
      // Skin, a pale ring, then the seeds.
      fill(face(FACE), tone.shade),
      fill(face(ellipse(0, 0, 0.84, 0.53)), color.butter.light),
      fill(face(ellipse(0, 0.01, 0.54, 0.32)), tone.light),
      ...[-0.26, 0, 0.26].map((dx) =>
        fill(face(ellipse(dx, 0, 0.075, 0.14, dx * 60)), color.butter.light)
      )
    );
  }
  if (s.root) {
    const [x, y] = outline[COUNT / 2];
    body.unshift(fill(place(ROOT, x, y - 1 * scale, scale, s.lean), color.butter.deep));
  }
  return BEHIND.has(s.topper) ? [...topper, ...body] : [...body, ...topper];
}
