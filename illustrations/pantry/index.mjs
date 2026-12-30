import { fitter, reshape } from "../layers.mjs";
import { block } from "./block.mjs";
import { bunch } from "./bunch.mjs";
import { cluster } from "./cluster.mjs";
import { container } from "./container.mjs";
import { leaves } from "./leaves.mjs";
import { pile } from "./pile.mjs";
import { pod } from "./pod.mjs";
import { produce } from "./produce.mjs";
import { staples } from "./staples.mjs";

const parts = { container, pile, bunch, block, cluster, pod, leaves, ...produce, ...staples };

/** Pantry parts are drawn at any size, then turned and fitted to the canvas. */
const fitted =
  ({ draw, turn }) =>
  (settings) => {
    const layers = draw(settings);
    const { fit } = fitter(
      layers.map(({ shape }) => shape),
      turn?.(settings) ?? 0,
      3
    );
    return reshape(layers, fit);
  };

export const pantry = Object.fromEntries(
  Object.entries(parts).map(([shape, part]) => [shape, { ...part, draw: fitted(part) }])
);

/** Pantry foods that can be shown two or three at a time. */
export const pantryFoods = Object.keys({ ...produce, ...staples }).filter(
  (shape) => !["cinnamon", "sausages", "salami", "clams", "scallops", "mozzarella"].includes(shape)
);
