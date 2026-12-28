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
