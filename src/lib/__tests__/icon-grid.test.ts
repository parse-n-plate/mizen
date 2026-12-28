import { describe, expect, it } from "vitest";
import { indexAt, strideFor } from "../icon-grid";

describe.each([1, 2, 7, 64, 157])("an endless grid of %i icons", (count) => {
  const stride = strideFor(count);
  const at = (col: number, row: number) => indexAt(col, row, count, stride);

  it("shows every icon, in every direction", () => {
    for (const row of [-900, -1, 0, 5]) {
      const seen = new Set(Array.from({ length: count }, (_, col) => at(col - 40, row)));
      expect(seen.size).toBe(count);
    }
  });

  it("keeps copies of an icon apart", () => {
    const reach = Math.floor(Math.sqrt(count) * 0.75);
    for (let row = -reach; row <= reach; row++) {
      for (let col = -reach; col <= reach; col++) {
        if ((col || row) && Math.hypot(col, row) < reach) expect(at(col, row)).not.toBe(at(0, 0));
      }
    }
  });
});
