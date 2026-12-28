// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { originalOf, type Draft } from "@/lib/illustration-maker";
import { marksKey, readMarks, saveMarks } from "../marks";

const lemon = originalOf("lemon") as Draft;
const stroke = { id: 1, pen: "pen" as const, color: "#111111", size: 5, opacity: 1 };
const strokes = [{ ...stroke, points: [[10, 10, 0.5] as [number, number, number]] }];
const marks = { draft: lemon, backdrop: "#ffffff", strokes };

describe("annotations", () => {
  beforeEach(() => localStorage.clear());

  it("keeps the marks of each illustration, and forgets one once it has none", () => {
    saveMarks("lemon", marks);
    saveMarks("ramen", { ...marks, draft: originalOf("ramen") as Draft });
    expect(Object.keys(readMarks())).toEqual(["lemon", "ramen"]);
    saveMarks("lemon", { ...marks, strokes: [] });
    expect(Object.keys(readMarks())).toEqual(["ramen"]);
  });

  it("starts empty when what was saved cannot be drawn", () => {
    localStorage.setItem("mizen-illustration-marks", JSON.stringify({ lemon: { draft: {} } }));
    expect(readMarks()).toEqual({});
  });

  it("tells random illustrations apart by how they look", () => {
    const random = { ...lemon, from: "" };
    const other = { ...(originalOf("tomato") as Draft), from: "" };
    expect(marksKey(lemon)).toBe("lemon");
    expect(marksKey(random)).toBe(marksKey({ ...random, name: "Renamed" }));
    expect(marksKey(random)).not.toBe(marksKey(other));
  });
});
