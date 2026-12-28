/**
 * Turns clean shapes into Mizen's slightly uneven, paper-cut outlines.
 *
 * Shapes are authored on a 128 x 128 grid. The unevenness is seeded by the
 * shape itself, so a shared part has the same edge in every illustration and
 * rebuilding never changes a file that nobody edited.
 */

const STEP = 2.8;
export const EDGE = 0.42;

const hash = (points) => {
  let h = 2166136261;
  for (const [x, y] of points) {
    h = Math.imul(h ^ Math.round(x * 10), 16777619);
    h = Math.imul(h ^ Math.round(y * 10), 16777619);
  }
  return h >>> 0;
};

const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Evenly spaced points along a polyline. */
function resample(points, closed) {
  const line = closed ? [...points, points[0]] : points;
  const total = line.slice(1).reduce((sum, p, i) => sum + dist(line[i], p), 0);
  const count = Math.max(closed ? 10 : 3, Math.round(total / STEP));
  const gap = total / count;
  const out = [line[0]];
  let travelled = 0;
  for (let i = 1; i < line.length && out.length < count; i++) {
    const length = dist(line[i - 1], line[i]);
    while (length > 0 && out.length < count && travelled + length >= out.length * gap) {
      const t = (out.length * gap - travelled) / length;
      out.push([
        line[i - 1][0] + (line[i][0] - line[i - 1][0]) * t,
        line[i - 1][1] + (line[i][1] - line[i - 1][1]) * t,
      ]);
    }
    travelled += length;
  }
  if (!closed) out.push(line.at(-1));
  return out;
}

/** An ellipse, optionally turned by `turn` degrees. */
export function ellipse(cx, cy, rx, ry = rx, turn = 0) {
  const a = (turn * Math.PI) / 180;
  return Array.from({ length: 72 }, (_, i) => {
    const t = (i / 72) * Math.PI * 2;
    const x = Math.cos(t) * rx;
    const y = Math.sin(t) * ry;
    return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
  });
}

/** Points along SVG path data. Supports absolute M, L, Q, C and Z in one subpath. */
export function path(d) {
  const tokens = d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?|[A-Za-z]/g);
  const points = [];
  let command = "";
  let i = 0;
  const next = () => [Number(tokens[i++]), Number(tokens[i++])];
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) command = tokens[i++];
    if (command === "Z") break;
    if (command === "M" || command === "L") {
      points.push(next());
    } else if (command === "Q" || command === "C") {
      const p = [points.at(-1), next(), next()];
      if (command === "C") p.push(next());
      for (let s = 1; s <= 20; s++) {
        let q = p;
        while (q.length > 1) {
          q = q
            .slice(1)
            .map((b, k) => [
              q[k][0] + ((b[0] - q[k][0]) * s) / 20,
              q[k][1] + ((b[1] - q[k][1]) * s) / 20,
            ]);
        }
        points.push(q[0]);
      }
    } else {
      throw new Error(`Unsupported path command "${command}" in "${d}"`);
    }
  }
  return points;
}

/** A smooth curve through points. */
export function smooth(points, closed = true) {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[Math.min(n - 1, Math.max(0, i))]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < 8; s++) {
      const t = s / 8;
      out.push(
        [0, 1].map(
          (k) =>
            0.5 *
            (2 * b[k] +
              (c[k] - a[k]) * t +
              (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
              (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)
        )
      );
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
}

/** A round-ended line along path data or points. `end` tapers the far end. */
export function line(d, width, end = width) {
  const spine = resample(typeof d === "string" ? path(d) : d, false);
  const last = spine.length - 1;
  const normal = (i) => {
    const a = spine[Math.max(0, i - 1)];
    const b = spine[Math.min(last, i + 1)];
    const l = dist(a, b) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  const half = (i) => (width + ((end - width) * i) / last) / 2;
  const side = (sign) =>
    spine.map(([x, y], i) => {
      const [nx, ny] = normal(i);
      return [x + sign * nx * half(i), y + sign * ny * half(i)];
    });
  const cap = (i, from) => {
    const [nx, ny] = normal(i);
    const start = Math.atan2(ny, nx) + from;
    return Array.from({ length: 7 }, (_, k) => {
      const t = start - ((k + 1) / 8) * Math.PI;
      return [spine[i][0] + Math.cos(t) * half(i), spine[i][1] + Math.sin(t) * half(i)];
    });
  };
  return [...side(1), ...cap(last, 0), ...side(-1).reverse(), ...cap(0, Math.PI)];
}

/** Moves, scales and turns a shape around the origin it was drawn at. */
export function place(points, x, y, scale = 1, turn = 0) {
  const a = (turn * Math.PI) / 180;
  return points.map(([px, py]) => [
    x + (px * Math.cos(a) - py * Math.sin(a)) * scale,
    y + (px * Math.sin(a) + py * Math.cos(a)) * scale,
  ]);
}

/** SVG path data with the hand-cut edge applied. */
export function toPathData(shape, roughness = EDGE) {
  const points = resample(shape, true);
  const rand = random(hash(shape));
  const n = points.length;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const size = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  // Small details get a calmer edge, or they turn into lumps.
  const edge = roughness * Math.min(1, size / 14);
  const cut = points.map((p, i) => {
    const a = points[(i + n - 1) % n];
    const b = points[(i + 1) % n];
    const l = dist(a, b) || 1;
    const offset = (rand() * 2 - 1) * edge;
    return [p[0] - ((b[1] - a[1]) / l) * offset, p[1] + ((b[0] - a[0]) / l) * offset];
  });
  // Whole tenths and relative steps keep the files small.
  const tenths = cut.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
  const mid = (a, b) => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
  const step = (from, to) => {
    const [x, y] = [to[0] - from[0], to[1] - from[1]].map((v) => String(v / 10).replace("0.", "."));
    return y.startsWith("-") ? x + y : `${x} ${y}`;
  };
  let at = mid(tenths[n - 1], tenths[0]);
  let d = `M${at[0] / 10} ${at[1] / 10}q`;
  tenths.forEach((p, i) => {
    const to = mid(p, tenths[(i + 1) % n]);
    const separator = i && !step(at, p).startsWith("-") ? " " : "";
    d += `${separator}${step(at, p)}${step(at, to).startsWith("-") ? "" : " "}${step(at, to)}`;
    at = to;
  });
  return `${d}z`;
}
