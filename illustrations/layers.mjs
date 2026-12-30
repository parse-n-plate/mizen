import { place } from "./geometry.mjs";
import { shadeOf } from "./palette.mjs";

/** A filled shape. Anything in `inside` is cut to the shape's own edge. */
export const fill = (shape, paint, inside = []) => ({ shape, paint, inside });

/** Says which part of an illustration some layers belong to. */
export const named = (part, layers) => layers.map((layer) => ({ ...layer, part }));

/** Layers cut to an area that is not itself drawn. */
export const cut = (shape, inside) => ({ shape, inside });

/** The same drawing with every shape passed through `change`. */
export const reshape = (layers, change) =>
  layers.map((layer) => ({
    ...layer,
    shape: change(layer.shape),
    inside: reshape(layer.inside ?? [], change),
  }));

/** Turns a drawing by `lean` degrees, then sizes and centers it on the canvas. */
export function fitter(shapes, lean, margin = 2.5) {
  const a = (lean * Math.PI) / 180;
  const turn = ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const points = shapes.flat().map(turn);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = (128 - margin * 2) / Math.max(right - left, bottom - top);
  return {
    scale,
    fit: (shape) =>
      shape.map((point) => {
        const [x, y] = turn(point);
        return [64 + (x - (left + right) / 2) * scale, 64 + (y - (top + bottom) / 2) * scale];
      }),
  };
}

/** The points a viewer sees. Shading inside a shape may overshoot it on purpose. */
export const visiblePoints = (layers) =>
  layers.flatMap(({ shape, paint, inside = [] }) => (paint ? shape : visiblePoints(inside)));

/** Everything under `shadow` turns one tone darker, except what is already shaded. */
export const shaded = (layers, shadow, under) =>
  layers.map((layer) => {
    const lit =
      layer.paint !== shadeOf(under) &&
      !layer.inside.some(({ paint }) => shadeOf(paint) === layer.paint);
    return {
      ...layer,
      inside: [
        ...(lit ? shadow.map((shape) => fill(shape, shadeOf(layer.paint))) : []),
        ...shaded(layer.inside, shadow, layer.paint),
      ],
    };
  });

export const amountRange = [1, 3, 1];

/**
 * Two or three of the same thing, side by side with the front one lit. They sit
 * across the way the thing leans, so long foods lie next to each other.
 */
export function several(layers, amount = 1, lean = 0) {
  if (amount < 2) return layers;
  const a = ((lean + 12) * Math.PI) / 180;
  const [across, down] = [
    [Math.cos(a), Math.sin(a)],
    [-Math.sin(a), Math.cos(a)],
  ];
  const span = ([dx, dy]) => {
    const values = layers.flatMap(({ shape }) => shape.map(([x, y]) => x * dx + y * dy));
    return Math.max(...values) - Math.min(...values);
  };
  const copy = (right, lower, size, turn) =>
    reshape(layers, (shape) =>
      place(
        shape.map(([x, y]) => [x - 64, y - 64]),
        across[0] * right + down[0] * lower,
        across[1] * right + down[1] * lower,
        size,
        turn
      )
    );
  const step = span(across) * (amount > 2 ? 0.62 : 0.74);
  const front = copy(0, amount > 2 ? span(down) * 0.2 : 0, 1, 0);
  const behind = (side) =>
    shaded(
      copy(side * step, 0, 0.94, side * 9),
      front.map(({ shape }) =>
        shape.map(([x, y]) => [x + side * across[0] * 4, y + side * across[1] * 4])
      )
    );
  const all = [...(amount > 2 ? behind(-1) : []), ...behind(1), ...front];
  const { fit } = fitter(
    all.map(({ shape }) => shape),
    0
  );
  return reshape(all, fit);
}
