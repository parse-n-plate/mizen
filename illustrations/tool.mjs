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
  [0, 0.235],
  [0.08, 0.27],
  [0.18, 0.37],
  [0.3, 0.46],
  [0.44, 0.5],
  [0.6, 0.495],
  [0.75, 0.44],
  [0.88, 0.32],
  [0.97, 0.15],
];
const WHISK = [
  [0, 0.09],
  [0.1, 0.19],
  [0.2, 0.29],
  [0.3, 0.37],
  [0.42, 0.44],
  [0.54, 0.485],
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
    const [w, h] = [s.headWidth, s.headLength];
    const neck = s.width * (1 - s.taper) * 0.5;
    const outline = smooth([
      [-neck * 0.7, base + h * 0.24],
      [-neck * 0.96, base + h * 0.1],
      ...both(
        SPOON.map(([up, half]) => [up, Math.max(half, up < 0.1 ? neck / w : 0)]),
        base,
        h,
        w
      ),
      [neck * 0.96, base + h * 0.1],
      [neck * 0.7, base + h * 0.24],
    ]);
    // One band of shade runs up the handle and around the right of the bowl.
    const shade = smooth([
      [s.width * 0.16, base + h * 0.7],
      [s.width * 0.16, base + h * 0.3],
      [s.width * 0.17, base + h * 0.05],
      [w * 0.24, base - h * 0.12],
      [w * 0.36, base - h * 0.3],
      [w * 0.41, base - h * 0.5],
      [w * 0.42, base - h * 0.68],
      [w * 0.5, base - h * 0.86],
      [w * 0.8, base - h * 0.8],
      [w * 0.8, base + h * 0.7],
    ]);
    const [rx, ry] = [w * 0.31 * s.detail, h * 0.31 * s.detail];
    const hollow = [
      [-0.05, -1],
      [0.62, -0.78],
      [0.98, -0.12],
      [0.8, 0.55],
      [0.2, 1],
      [-0.5, 0.86],
      [-0.95, 0.28],
      [-0.84, -0.5],
    ].map(([x, y]) => [-w * 0.06 + x * rx, base - h * 0.54 + y * ry]);
    return [
      handle(s, tone),
      fill(outline, headTone.main, [fill(shade, headTone.shade)]),
      fill(smooth(hollow), headTone.shade),
    ];
  },
  whisk: (s, tone, headTone) => {
    // The wires start behind the end of the handle, narrower than it is.
    const end = (s.width * (1 - s.taper)) / 2;
    const top = -s.length - end * 0.6;
    const base = top + 3;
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
      fill(
        smooth([
          [-end * 1.12, -s.length * 0.6],
          [-s.width * 0.5, -s.width * 0.55],
          [-s.width * 0.36, -s.width * 0.14],
          [0, 0],
          [s.width * 0.36, -s.width * 0.14],
          [s.width * 0.5, -s.width * 0.55],
          [end * 1.12, -s.length * 0.6],
          [end, -s.length],
          [end * 0.86, top + 1],
          [end * 0.4, top],
          [-end * 0.4, top],
          [-end * 0.86, top + 1],
          [-end, -s.length],
        ]),
        tone.main,
        [
          fill(
            [
              [-s.width, -s.length * 0.92],
              [s.width, -s.length * 0.8],
              [s.width, top - 5],
              [-s.width, top - 5],
            ],
            tone.shade
          ),
        ]
      ),
    ];
  },
  spatula: (s, tone, headTone) => {
    const base = -s.length;
    const [w, h] = [s.headWidth / 2, s.headLength];
    const start = base - h * 0.34;
    const slots = Math.round(s.detail);
    return [
      fill(line(`M0 ${base + 4}L0 ${start - 4}`, s.width * 0.5), color.steel.shade),
      handle(s, { ...tone, shade: tone.main }),
      fill(
        smooth([
          [-s.width * 0.3, start + h * 0.05],
          [-w * 0.5, start + h * 0.015],
          [-w * 0.76, start - h * 0.05],
          [-w * 0.86, start - h * 0.15],
          [-w * 0.98, base - h * 0.88],
          [-w * 0.95, base - h * 0.97],
          [-w * 0.8, base - h],
          [w * 0.8, base - h],
          [w * 0.95, base - h * 0.97],
          [w * 0.98, base - h * 0.88],
          [w * 0.86, start - h * 0.15],
          [w * 0.76, start - h * 0.05],
          [w * 0.5, start + h * 0.015],
          [s.width * 0.3, start + h * 0.05],
        ]),
        headTone.main,
        [
          // Down the right side and around the bottom corner.
          fill(
            smooth([
              [w * 0.8, base - h * 1.1],
              [w * 0.76, base - h * 0.7],
              [w * 0.68, start - h * 0.2],
              [w * 0.5, start - h * 0.09],
              [w * 0.1, start - h * 0.045],
              [-w * 0.7, start - h * 0.02],
              [-w * 0.7, start + h * 0.3],
              [w * 2, start + h * 0.3],
              [w * 2, base - h * 1.1],
            ]),
            headTone.shade
          ),
        ]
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
    const neck = (s.width * (1 - s.taper)) / 2;
    const tines = Math.max(2, Math.round(s.detail));
    const gap = 0.62;
    const wide = (w * 2) / (tines + (tines - 1) * gap);
    const [tip, valley] = [base - h, base - h * 0.5];
    // One outline for the whole head, so there are no joints to line up.
    const prongs = Array.from({ length: tines }, (_, i) => {
      const left = -w + i * wide * (1 + gap);
      const right = left + wide;
      // The outer tines are a little shorter, which rounds off the head.
      const top = tip + h * 0.05 * Math.abs(i / (tines - 1) - 0.5) * 2;
      return [
        [left, valley - h * 0.08],
        [left + wide * 0.08, top + wide * 0.6],
        [left + wide * 0.5, top],
        [right - wide * 0.08, top + wide * 0.6],
        [right, valley - h * 0.08],
        ...(i < tines - 1 ? [[right + (wide * gap) / 2, valley]] : []),
      ];
    }).flat();
    return [
      handle(s, tone),
      fill(
        smooth([
          [-neck, base + h * 0.2],
          [-neck, base + h * 0.02],
          [-neck * 1.25, base - h * 0.08],
          [-w * 0.8, base - h * 0.22],
          [-w, base - h * 0.38],
          ...prongs,
          [w, base - h * 0.38],
          [w * 0.8, base - h * 0.22],
          [neck * 1.25, base - h * 0.08],
          [neck, base + h * 0.02],
          [neck, base + h * 0.2],
        ]),
        headTone.main,
        [
          // The shadow on the handle runs on up the right of the head.
          fill(
            smooth([
              [s.width * 0.16, base + h],
              [s.width * 0.16, base + h * 0.5],
              [s.width * 0.16, base + h * 0.16],
              [s.width * 0.22, base - h * 0.02],
              [neck * 0.95, base - h * 0.13],
              [w * 0.55, base - h * 0.24],
              [w * 0.74, base - h * 0.42],
              [w - wide * 0.34, tip + h * 0.2],
              [w - wide * 0.3, tip - h * 0.1],
              [w * 2, tip - h * 0.1],
              [w * 2, base + h],
            ]),
            headTone.shade
          ),
        ]
      ),
    ];
  },
  knife: (s, tone, headTone) => {
    const base = -s.length;
    const [w, h] = [s.headWidth, s.headLength];
    const left = -w * 0.41;
    const rivets = Math.round(s.detail);
    return [
      // It ends under the blade.
      reshape([handle(s, { ...tone, shade: tone.main })], (shape) =>
        shape.map(([x, y]) => [x - w * 0.1, y])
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
          // Along the cutting edge, widest at the heel.
          fill(
            smooth([
              [left - w * 0.2, base + h * 0.02],
              [left + w * 0.3, base - h * 0.02],
              [left + w * 0.6, base - h * 0.12],
              [left + w * 0.76, base - h * 0.32],
              [left + w * 0.8, base - h * 0.56],
              [left + w * 0.86, base - h * 0.76],
              [left + w * 1.5, base - h * 0.7],
              [left + w * 1.5, base + h * 0.3],
              [left - w * 0.2, base + h * 0.3],
            ]),
            headTone.shade
          ),
        ]
      ),
      ...Array.from({ length: rivets }, (_, i) =>
        fill(
          ellipse(
            -w * 0.12,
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
    const r = w * 0.6;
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
          fill(
            line(
              `M${w * 0.6} ${near - s.headLength * 0.14}L${w * 0.52} ${far + s.headLength * 0.14}`,
              w * 0.24
            ),
            headTone.shade
          ),
        ]
      ),
    ];
  },
};

/** What the last dial controls for each head, and its range. */
export const toolDetails = {
  spoon: ["hollow", 0.4, 1.15, 0.01],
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
  fork: {
    color: "steel",
    headColor: "steel",
    length: 58,
    width: 10,
    taper: 0.2,
    headLength: 42,
    headWidth: 27,
    detail: 3,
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
    width: 11,
    taper: 0,
    headLength: 66,
    headWidth: 30,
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
