import { ellipse, line, smooth } from "./geometry.mjs";
import { fill, fitter, reshape } from "./layers.mjs";
import { color } from "./palette.mjs";

/**
 * Tools are a handle plus a head. They are drawn upright, with the end of the
 * handle at 0,0 and the head above it, then leaned and sized to the canvas.
 * Only proportions matter, so making the handle longer makes the head smaller.
 *
 * The outlines below were measured from the original artwork.
 */

/** Half widths from the neck to the tip, as `[distance up the head, half width]`. */
const SPOON = [
  [0.02, 0.24],
  [0.12, 0.36],
  [0.24, 0.45],
  [0.36, 0.492],
  [0.48, 0.5],
  [0.6, 0.495],
  [0.72, 0.475],
  [0.84, 0.42],
  [0.94, 0.3],
  [0.99, 0.13],
];
const WHISK = [
  [0.02, 0.14],
  [0.1, 0.24],
  [0.2, 0.33],
  [0.3, 0.4],
  [0.42, 0.46],
  [0.54, 0.495],
  [0.66, 0.5],
  [0.78, 0.48],
  [0.88, 0.42],
  [0.96, 0.27],
  [1, 0.08],
];

const both = (profile, base, length, width) => [
  ...profile.map(([up, half]) => [-half * width, base - up * length]),
  ...profile.map(([up, half]) => [half * width, base - up * length]).reverse(),
];

const box = (left, right, bottom, top) => [
  [left, bottom],
  [left, top],
  [right, top],
  [right, bottom],
];

const handle = ({ length, width, taper }, tone, extra = []) => {
  const end = width * (1 - taper);
  return fill(line(`M0 ${-width / 2}L0 ${-length}`, width, end), tone.main, [
    fill(box(width * 0.16, width, 5, -length - width), tone.shade),
    ...extra,
  ]);
};

const heads = {
  spoon: (s, tone, headTone) => {
    const base = -s.length;
    const neck = s.width * (1 - s.taper) * 0.5;
    const outline = smooth([
      [-neck * 0.9, base + s.headLength * 0.2],
      [-neck * 0.95, base + s.headLength * 0.1],
      ...both(SPOON, base, s.headLength, s.headWidth),
      [neck * 0.95, base + s.headLength * 0.1],
      [neck * 0.9, base + s.headLength * 0.2],
    ]);
    return [
      handle(s, tone),
      fill(outline, headTone.main, [
        fill(
          smooth([
            [s.width * 0.16, base + s.headLength * 0.2],
            [s.headWidth * 0.2, base - s.headLength * 0.2],
            [s.headWidth * 0.4, base - s.headLength * 0.45],
            [s.headWidth * 0.42, base - s.headLength * 0.8],
            [s.headWidth, base - s.headLength],
            [s.headWidth, base + s.headLength * 0.2],
          ]),
          headTone.shade
        ),
      ]),
      fill(
        ellipse(
          -s.headWidth * 0.05,
          base - s.headLength * 0.54,
          s.headWidth * 0.3 * s.detail,
          s.headLength * 0.31 * s.detail
        ),
        headTone.shade
      ),
    ];
  },
  ladle: (s, tone, headTone) => {
    const middle = -s.length - s.headLength * 0.42;
    const [rx, ry] = [s.headWidth / 2, s.headLength / 2];
    return [
      handle(s, tone),
      fill(ellipse(0, middle, rx, ry), headTone.main, [
        fill(ellipse(-rx * 0.28, middle - ry * 0.2, rx, ry), headTone.light),
        fill(
          ellipse(-rx * 0.12, middle - ry * 0.12, rx * 0.72 * s.detail, ry * 0.72 * s.detail),
          headTone.deep
        ),
      ]),
    ];
  },
  whisk: (s, tone, headTone) => {
    const base = -s.length + 1;
    const loops = Math.round(s.detail);
    // More loops need thinner wires, or they merge into one shape.
    const wire = s.headWidth * [0.13, 0.115, 0.075, 0.055][loops - 1];
    const loop = (size, shift) => {
      const profile = both(WHISK, base, s.headLength - wire / 2, (s.headWidth - wire) * size);
      return line(
        smooth(
          profile.map(([x, y]) => [x + shift, y]),
          false
        ),
        wire
      );
    };
    return [
      ...Array.from({ length: loops }, (_, i) =>
        fill(loop(1 - i / loops, loops === 2 ? i * s.headWidth * 0.03 : 0), headTone.main)
      ),
      handle({ ...s }, { ...tone, shade: tone.main }, [
        fill(box(-s.width, s.width, -s.length * 0.86, -s.length - s.width), tone.shade),
      ]),
    ];
  },
  spatula: (s, tone, headTone) => {
    const base = -s.length;
    const [w, h] = [s.headWidth / 2, s.headLength];
    const start = base - h * 0.34;
    const slots = Math.round(s.detail);
    return [
      fill(line(`M0 ${base + 4}L0 ${start - 4}`, s.width * 0.5), color.steel.shade),
      handle(s, tone),
      fill(
        smooth([
          [-w * 0.55, start],
          [-w * 0.74, start - h * 0.02],
          [-w * 0.82, start - h * 0.08],
          [-w * 0.98, base - h * 0.88],
          [-w * 0.95, base - h * 0.97],
          [-w * 0.8, base - h],
          [w * 0.8, base - h],
          [w * 0.95, base - h * 0.97],
          [w * 0.98, base - h * 0.88],
          [w * 0.82, start - h * 0.08],
          [w * 0.74, start - h * 0.02],
          [w * 0.55, start],
        ]),
        headTone.main,
        [fill(box(w * 0.55, w * 2, 0, base - h - 5), headTone.shade)]
      ),
      ...Array.from({ length: slots }, (_, i) => {
        const x = (i - (slots - 1) / 2) * ((w * 1.3) / Math.max(slots, 2));
        return fill(
          line(`M${x} ${start - h * 0.14}L${x * 1.12} ${base - h * 0.85}`, w * 0.17),
          headTone.deep
        );
      }),
    ];
  },
  fork: (s, tone, headTone) => {
    const base = -s.length;
    const [w, h] = [s.headWidth / 2, s.headLength];
    const tines = Math.max(2, Math.round(s.detail));
    const wide = (w * 2) / (tines * 1.65 - 0.65);
    return [
      handle(s, tone),
      ...Array.from({ length: tines }, (_, i) => {
        const x = -w + wide / 2 + i * wide * 1.65;
        return fill(
          line(`M${x} ${base - h * 0.45}L${x} ${base - h + wide / 2}`, wide),
          i === tines - 1 ? headTone.shade : headTone.main
        );
      }),
      fill(
        smooth([
          [-s.width * 0.4, base + 5],
          [-s.width * 0.42, base - h * 0.06],
          [-w * 0.85, base - h * 0.26],
          [-w, base - h * 0.42],
          [-w, base - h * 0.54],
          [w, base - h * 0.54],
          [w, base - h * 0.42],
          [w * 0.85, base - h * 0.26],
          [s.width * 0.42, base - h * 0.06],
          [s.width * 0.4, base + 5],
        ]),
        headTone.main,
        [fill(box(w * 0.3, w * 2, 10, base - h), headTone.shade)]
      ),
    ];
  },
  knife: (s, tone, headTone) => {
    const base = -s.length;
    const [w, h] = [s.headWidth, s.headLength];
    const left = -w * 0.41;
    const rivets = Math.round(s.detail);
    return [
      reshape([handle(s, { ...tone, shade: tone.main })], (shape) =>
        shape.map(([x, y]) => [x - w * 0.055, y])
      )[0],
      fill(
        smooth([
          [left, base + h * 0.07],
          [left - w * 0.02, base - h * 0.4],
          [left - w * 0.02, base - h * 0.8],
          [left + w * 0.02, base - h * 0.97],
          [left + w * 0.16, base - h * 0.99],
          [left + w * 0.46, base - h * 0.9],
          [left + w * 0.78, base - h * 0.68],
          [left + w * 0.97, base - h * 0.34],
          [left + w, base - h * 0.04],
          [left + w * 0.93, base + h * 0.06],
          [left + w * 0.6, base + h * 0.03],
        ]),
        headTone.main,
        [
          fill(
            [
              [-w, base - h * 0.02],
              [w, base - h * 0.12],
              [w, 5],
              [-w, 5],
            ],
            headTone.shade
          ),
          fill(
            line(
              `M${left + w * 0.6} ${base - h * 0.2}L${left + w * 0.5} ${base - h * 0.76}`,
              w * 0.11
            ),
            headTone.shade
          ),
        ]
      ),
      ...Array.from({ length: rivets }, (_, i) =>
        fill(
          ellipse(
            -w * 0.09,
            -s.length * (rivets === 1 ? 0.5 : 0.38 + (0.42 * i) / (rivets - 1)),
            s.width * 0.13
          ),
          "#dba102"
        )
      ),
    ];
  },
  rollingPin: (s, tone, headTone) => {
    const near = -s.length;
    const far = near - s.headLength;
    const w = s.headWidth / 2;
    const r = w * 0.45;
    return [
      fill(line(`M0 ${far + 4}L0 ${far - s.length + s.width / 2}`, s.width), tone.shade),
      fill(line(`M0 ${-s.width / 2}L0 ${near}`, s.width), tone.shade),
      fill(
        smooth([
          [-w, near - r * 1.2],
          [-w, far + r * 1.4],
          [-w * 0.95, far + r * 0.6],
          [-w * 0.72, far + r * 0.1],
          [-w * 0.4, far],
          [w * 0.4, far],
          [w * 0.72, far + r * 0.1],
          [w * 0.95, far + r * 0.6],
          [w, far + r * 1.4],
          [w, near - r * 1.2],
          [w * 0.95, near - r * 0.4],
          [w * 0.7, near + r * 0.1],
          [w * 0.3, near + r * 0.3],
          [-w * 0.3, near + r * 0.3],
          [-w * 0.7, near + r * 0.1],
          [-w * 0.95, near - r * 0.4],
        ]),
        headTone.main,
        [
          fill(ellipse(0, near + r * 0.1, w * 0.86, r * 0.62), headTone.shade),
          fill(
            line(
              `M${w * 0.6} ${near - s.headLength * 0.2}L${w * 0.45} ${far + s.headLength * 0.08}`,
              w * 0.2
            ),
            headTone.shade
          ),
        ]
      ),
      fill(line(`M0 ${-s.width / 2}L0 ${near - 1}`, s.width), tone.shade),
    ];
  },
};

/** What the last dial controls for each head, and its range. */
export const toolDetails = {
  spoon: ["hollow", 0.4, 1.15, 0.01],
  ladle: ["hollow", 0.4, 1.15, 0.01],
  whisk: ["loops", 1, 4, 1],
  spatula: ["slots", 0, 5, 1],
  fork: ["tines", 2, 5, 1],
  knife: ["rivets", 0, 3, 1],
  rollingPin: null,
};

/** Starting values for each head. A catalog entry only lists what it changes. */
export const toolTemplates = {
  spoon: {
    color: "wood",
    headColor: "wood",
    length: 58,
    width: 14,
    taper: 0,
    headLength: 42,
    headWidth: 30,
    detail: 1,
    lean: 43,
  },
  whisk: {
    color: "orange",
    headColor: "blue",
    length: 44,
    width: 17,
    taper: 0.22,
    headLength: 56,
    headWidth: 36,
    detail: 2,
    lean: 39,
  },
  spatula: {
    color: "red",
    headColor: "steel",
    length: 48,
    width: 12,
    taper: 0.1,
    headLength: 52,
    headWidth: 32,
    detail: 3,
    lean: 43,
  },
  ladle: {
    color: "blue",
    headColor: "blue",
    length: 66,
    width: 10,
    taper: 0.1,
    headLength: 36,
    headWidth: 38,
    detail: 1,
    lean: 43,
  },
  fork: {
    color: "steel",
    headColor: "steel",
    length: 58,
    width: 10,
    taper: 0.2,
    headLength: 42,
    headWidth: 25,
    detail: 4,
    lean: 43,
  },
  knife: {
    color: "forest",
    headColor: "steel",
    length: 42,
    width: 15.5,
    taper: 0.07,
    headLength: 60,
    headWidth: 26,
    detail: 2,
    lean: 45,
  },
  rollingPin: {
    color: "red",
    headColor: "orange",
    length: 17,
    width: 9.5,
    taper: 0,
    headLength: 66,
    headWidth: 25,
    detail: 0,
    lean: 48,
  },
};

export const toolHeads = Object.keys(toolTemplates);

/** Dial ranges shared by every head. */
export const toolRanges = {
  length: [10, 90, 0.5],
  width: [5, 30, 0.5],
  taper: [-0.4, 0.7, 0.01],
  headLength: [20, 80, 0.5],
  headWidth: [12, 60, 0.5],
  lean: [-90, 90, 1],
};

export function buildTool(spec) {
  const template = toolTemplates[spec.head];
  if (!template) throw new Error(`Unknown tool head "${spec.head}"`);
  const s = { ...template, ...spec };
  const layers = heads[s.head](s, color[s.color], color[s.headColor]);
  const { fit } = fitter(
    layers.map(({ shape }) => shape),
    s.lean
  );
  return reshape(layers, fit);
}
