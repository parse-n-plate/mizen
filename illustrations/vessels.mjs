import { ellipse, line, path } from "./geometry.mjs";
import { fill, reshape } from "./layers.mjs";
import { color } from "./palette.mjs";

/**
 * All round cookware comes from one builder. A shape is a rim, a body below it,
 * and what the shade covers. `body` is the right half of the outline and `shade`
 * is the shaded part, both measured from the middle of the rim: 1 across is the
 * edge of the rim, and 1 down is the bottom.
 */
const shapes = {
  bowl: {
    rim: { y: 50, rx: 55, ry: 24 },
    height: 66,
    body: "C1 .576 .58 1 0 1",
    shade: "M1.055 -.09C.98 .394 .727 .727 .036 1.045L1.2 1.21L1.2 -.09Z",
    inside: [0.855, 0.77, 0],
    surface: [0.782, 0.604, 4],
  },
  shallowBowl: {
    rim: { y: 54, rx: 61, ry: 32 },
    height: 54,
    body: "C.984 .556 .656 1 0 1",
    shade: "M1.02 .07C.85 .7 .39 .85 -.2 1.04L1.08 1.15Z",
    inside: [0.836, 0.8125, -1.5],
    surface: [0.795, 0.672, 2],
    grip: { from: [0.889, -0.05], to: [35, -29], width: 14.5, paint: "dark" },
  },
  steamer: {
    tone: "orange",
    rim: { y: 44, rx: 61, ry: 28 },
    height: 67.75,
    body: "L1 .59C.975 .863 .488 1 0 1",
    shade: "M.885 .09C.85 .59 .72 .8 .33 1.18L1.08 1.18L1.08 -.06Z",
    inside: [0.836, 0.768, -2],
    surface: [0.754, 0.607, 1],
    paints: { inside: () => color.brown.main },
    bands: [0.18, 0.41],
  },
  skillet: {
    rim: { y: 74, rx: 53, ry: 42 },
    height: 51,
    body: "L1 .196C1 .64 .552 1 0 1",
    inside: [0.84, 0.786, -3],
    surface: [0.755, 0.583, 5],
    paints: { rim: "main", body: "shade" },
    handles: "long",
    grip: { from: [0.66, -0.762], to: [27, -29], width: 17, paint: "main" },
  },
  saucepan: {
    rim: { y: 43, rx: 45, ry: 21 },
    height: 67,
    body: "C1 .284 .978 .493 .867 .672C.733 .896 .4 1 0 1",
    shade:
      "M1.044 .03C.822 .134 .756 .254 .711 .403C.622 .672 .311 .836 -.311 .866C-.533 .881 -.667 .91 -.756 1.09L1.156 1.09Z",
    inside: [0.833, 0.714, 1],
    surface: [0.767, 0.548, 4],
    paints: { rim: "main", inside: "dark" },
    handles: "long",
  },
  pot: {
    rim: { y: 42, rx: 43.5, ry: 16 },
    height: 55,
    body: "L1 .62C.93 .87 .655 1 .322 1L0 1",
    shade:
      "M.46 -.07C.483 .327 .529 .618 .207 .782C0 .89 -.138 .945 -.322 1.055L1.1 1.055L1.1 -.07Z",
    inside: [0.86, 0.74, 0],
    surface: [0.8, 0.58, 2],
    paints: { rim: "main", body: "light", shade: "main", inside: "dark" },
    handles: "loops",
    lid: true,
    centered: true,
  },
};

const PLATE = { tone: "cream" };
export const vesselShapes = [...Object.keys(shapes), "plate"];
export const vesselHandles = ["none", "long", "loops"];

/** Starting values for each vessel. A dish only lists what it changes. */
export const vesselTemplates = Object.fromEntries(
  Object.entries({ ...shapes, plate: PLATE }).map(([name, shape]) => [
    name,
    {
      tone: shape.tone ?? "blue",
      width: 1,
      depth: 1,
      handles: shape.handles ?? "none",
      lid: shape.lid ?? false,
      fire: false,
    },
  ])
);

const LONG = { from: [0.889, -0.05], to: [30, -19], width: 14.5, paint: "dark" };
const ROOM = 124;
const EDGE_ROOM = 1;
const KNOB = 12;
const LOOP = 17.7;
const FIRE = 17;

/** Path data in body units, placed on the canvas. */
const unit = (d, { cx, y, rx, height }) => {
  let isX = true;
  return d.replace(/-?\d*\.?\d+/g, (n) => {
    const value = isX ? cx + n * rx : y + n * height;
    isX = !isX;
    return value.toFixed(2);
  });
};

const openingAbove = ({ cx, cy, rx, ry }) => {
  const k = 0.5523;
  return path(
    // Above the back rim there is nothing to hide behind, so tools can lean out.
    `M-20 -20L148 -20L148 ${cy - ry}L${cx + rx} ${cy - ry}L${cx + rx} ${cy}` +
      `C${cx + rx} ${cy + ry * k} ${cx + rx * k} ${cy + ry} ${cx} ${cy + ry}` +
      `C${cx - rx * k} ${cy + ry} ${cx - rx} ${cy + ry * k} ${cx - rx} ${cy}L${cx - rx} ${cy - ry}L-20 ${cy - ry}Z`
  );
};

/** A campfire whose top sits just under `bottom`. */
const flames = (cx, bottom) => {
  const at = (d) => path(d).map(([x, y]) => [cx + x - 64, bottom + y - 97]);
  return [
    fill(
      at(
        "M52 106C46 98 42 92 44 84C50 86 54 88 56 91C58 82 60 78 64 74C68 78 72 84 73 91C76 88 80 85 84 84C86 92 82 100 78 106Z"
      ),
      color.yolk.main
    ),
    fill(
      at(
        "M44 108C44 102 54 102 64 103C74 102 84 102 84 108C84 113 74 114 64 114C54 114 44 113 44 108Z"
      ),
      color.yolk.main
    ),
    fill(
      at(
        "M58 108C54 104 52 100 53 97C56 97 58 98 60 100C60 95 62 92 64 89C67 92 69 95 69 100C71 98 74 97 77 97C77 101 75 105 71 108Z"
      ),
      color.lemon.main
    ),
  ];
};

const cover = ({ cx, y, rx, ry }, c) => {
  const [dip, dome] = [ry * 0.56, ry * 0.5 + 9];
  const at = (d) => {
    let isX = true;
    return path(
      d.replace(/-?\d*\.?\d+/g, (n) => {
        const value = isX ? cx + (n * rx) / 43.5 : y + (n > 0 ? (n * dip) / 9 : (n * dome) / 17);
        isX = !isX;
        return value.toFixed(2);
      })
    );
  };
  const top = y - dome;
  const knob = (d) => path(d).map(([x, py]) => [cx + x - 64, top + py - 25]);
  return [
    fill(line(`M${cx} ${top - 4}L${cx} ${top + 5}`, 10.5), c.deep),
    fill(at("M-44 0C-40 -10 -22 -17 0 -17C22 -17 40 -10 45 0L45 8L-44 8Z"), c.light, [
      fill(at("M26 -20C28 -8 24 -2 16 0C8 1 6 5 4 14L50 14L50 -20Z"), c.main),
    ]),
    fill(line(`M${cx} ${top - 1}L${cx} ${top + 4}`, 9.5), c.deep),
    fill(line(at("M-42 0C-24 12 24 12 43 1"), 6.8), c.deep),
    fill(
      knob("M52 19C52 14 58 13 64 13C70 13 76 14 76 19C76 24 70 26 64 26C58 26 52 24 52 19Z"),
      c.deep
    ),
  ];
};

function buildPlate({ tone, width, depth }) {
  const c = color[tone];
  const w = Math.min(width, 1.02);
  return {
    back: [
      fill(ellipse(64, 72 + 6 * depth, 60 * w, 31), c.shade),
      fill(ellipse(64, 72, 60 * w, 31), c.light),
      fill(ellipse(64, 72, 47 * w, 22), c.shade, [fill(ellipse(64, 75, 46 * w, 21), c.main)]),
    ],
    front: [],
    surface: { cx: 64, cy: 69, rx: 40 * w, ry: 17 },
  };
}

/**
 * Returns the layers behind the food, the layers in front of it, the `surface`
 * food sits on, and the `opening` food may not cross. A closed vessel hides its
 * food. Anything too big for the canvas is scaled down to fit.
 */
export function buildVessel(spec) {
  const template = vesselTemplates[spec.vessel];
  if (!template) throw new Error(`Unknown vessel "${spec.vessel}"`);
  const s = { ...template, ...spec, tone: spec.tone ?? template.tone };
  if (s.vessel === "plate") return buildPlate(s);

  const shape = shapes[s.vessel];
  const c = color[s.tone];
  const paint = { rim: "light", body: "main", shade: "shade", inside: "deep", ...shape.paints };
  const tone = (part) => (typeof paint[part] === "function" ? paint[part]() : c[paint[part]]);
  const grip = shape.grip ?? LONG;

  const rx = shape.rim.rx * s.width;
  const { ry } = shape.rim;
  const height = shape.height * s.depth;
  const reach = {
    none: [0, 0],
    long: [0, grip.from[0] * rx + grip.to[0] + grip.width / 2 - rx],
    loops: [LOOP, LOOP],
  }[s.handles];
  const above = s.lid ? ry * 0.5 + 9 + KNOB : ry;
  const below = height + (s.fire ? FIRE : 0);
  const across = rx * 2 + reach[0] + reach[1];

  const cx = 64 - across / 2 + reach[0] + rx;
  const settled = 64 + (above - below) / 2;
  const y = shape.centered || s.lid || s.fire || shape.rim.y + below > 126 ? settled : shape.rim.y;
  const box = { cx, y, rx, ry, height };
  const oval = ([across_, back, down]) => ({
    cx,
    cy: y + down,
    rx: rx * across_,
    ry: ry * back,
  });
  const inner = oval(shape.inside);
  const surface = oval(shape.surface);
  const bottom = y + height;

  const right = path(`M${unit("1 0", box)}${unit(shape.body, box)}`);
  const body = [...right, ...right.map(([x, py]) => [2 * cx - x, py]).reverse()];
  const loop = line(
    `M${cx - rx + 4.5} ${y + 8}C${cx - rx - 9.5} ${y + 6} ${cx - rx - 14.5} ${y + 11} ${cx - rx - 14.5} ${y + 16}C${cx - rx - 14.5} ${y + 23} ${cx - rx - 7.5} ${y + 24} ${cx - rx + 4.5} ${y + 24}`,
    7.4
  );
  // Legs start on the outline, which is well above the bottom on a round pan.
  const hip = Math.max(...right.filter(([x]) => x >= cx + rx * 0.55).map(([, py]) => py));
  const leg = line(
    `M${cx - rx * 0.55} ${hip - 3}C${cx - rx * 0.69} ${(hip + bottom) / 2 + 1} ${cx - rx * 0.76} ${bottom + 6} ${cx - rx * 0.78} ${bottom + 10}`,
    7
  );
  const mirror = (points) => points.map(([x, py]) => [2 * cx - x, py]);
  const seam = (down) => {
    const at = y + down * height;
    const dip = 0.5 * height;
    return `M${cx - rx - 3} ${at}C${cx - rx + 5} ${at + dip} ${cx + rx - 5} ${at + dip} ${cx + rx + 3} ${at}`;
  };
  const start = [cx + grip.from[0] * rx, y + grip.from[1] * ry];

  const back = [
    ...(s.handles === "long"
      ? [
          fill(
            line(
              `M${start.join(" ")}L${start[0] + grip.to[0]} ${start[1] + grip.to[1]}`,
              grip.width
            ),
            c[grip.paint]
          ),
        ]
      : []),
    ...(s.handles === "loops" ? [fill(loop, c.deep), fill(mirror(loop), c.deep)] : []),
    ...(s.fire ? [fill(leg, c.deep), fill(mirror(leg), c.deep)] : []),
    fill(body, tone("body"), [
      ...(shape.shade ? [fill(path(unit(shape.shade, box)), tone("shade"))] : []),
      ...(shape.bands ?? []).map((down) => fill(line(seam(down), 3.6), c.deep)),
      ...(shape.bands
        ? [0.5, 0.74, 0.93].map((down) =>
            fill(
              line(`M${cx - 6} ${y + down * height}L${cx + 4} ${y + down * height}`, 5.5),
              c.deep
            )
          )
        : []),
    ]),
    ...(s.lid
      ? []
      : [
          fill(ellipse(cx, y, rx + 0.4, ry), tone("rim")),
          fill(ellipse(inner.cx, inner.cy, inner.rx, inner.ry), tone("inside")),
        ]),
  ];
  const front = [...(s.lid ? cover(box, c) : []), ...(s.fire ? flames(cx, bottom) : [])];

  // Measured from the shapes themselves, since handles, lids and fire all reach further.
  const points = [...back, ...front].flatMap((layer) => layer.shape);
  const span = (axis) => {
    const values = points.map((point) => point[axis]);
    return [Math.min(...values), Math.max(...values)];
  };
  const [[left, end], [top, base]] = [span(0), span(1)];
  const fits = Math.min(left, top) >= EDGE_ROOM && Math.max(end, base) <= 128 - EDGE_ROOM;
  const scale = Math.min(1, ROOM / (end - left), ROOM / (base - top));
  const middle = [(left + end) / 2, (top + base) / 2];
  const fit = (shape) =>
    shape.map(([x, py]) => [64 + (x - middle[0]) * scale, 64 + (py - middle[1]) * scale]);
  const fitOval = (o) => ({
    cx: 64 + (o.cx - middle[0]) * scale,
    cy: 64 + (o.cy - middle[1]) * scale,
    rx: o.rx * scale,
    ry: o.ry * scale,
  });
  if (fits) return { back, front, surface, opening: openingAbove(inner), closed: s.lid };
  const sized = (layers) => reshape(layers, fit);
  return {
    back: sized(back),
    front: sized(front),
    surface: fitOval(surface),
    opening: openingAbove(fitOval(inner)),
    closed: s.lid,
  };
}
