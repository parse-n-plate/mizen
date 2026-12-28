/**
 * Lays a short list out on an endless grid. Each row starts `stride` further into
 * the list than the row above, which keeps copies of an icon as far apart as possible.
 */
export function strideFor(count: number): number {
  let best = { stride: 0, gap: 0 };
  for (let stride = 0; stride < count; stride++) {
    let gap = count;
    for (let row = 1; row < count && row < gap; row++) {
      const across = (row * stride) % count;
      gap = Math.min(gap, Math.hypot(Math.min(across, count - across), row));
    }
    if (gap > best.gap) best = { stride, gap };
  }
  return best.stride;
}

/** Which item of the list sits at a place on the grid. Works in every direction. */
export const indexAt = (col: number, row: number, count: number, stride: number): number =>
  (((col + row * stride) % count) + count) % count;
