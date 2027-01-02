import { afterEach, describe, expect, it, vi } from "vitest";
import {
  isPageTooComplex,
  MAX_PAGE_DEPTH,
  MAX_PAGE_NODES,
  PAGE_TOO_COMPLEX_MESSAGE,
} from "@/utils/page-limits";
import { parseRecipeFromUrl } from "@/utils/parseRecipe";

afterEach(() => vi.unstubAllGlobals());

describe("page limits", () => {
  it("accepts ordinary pages and refuses extreme nesting or element counts", () => {
    expect(isPageTooComplex("<div>".repeat(50) + "<p>Soup</p>")).toBe(false);
    expect(isPageTooComplex("<div>".repeat(MAX_PAGE_DEPTH + 10))).toBe(true);
    expect(isPageTooComplex("<br>".repeat(MAX_PAGE_NODES + 1))).toBe(true);
  });

  it("explains what to do when an imported page is too complex", async () => {
    vi.stubGlobal("fetch", async () => new Response("<div>".repeat(20_000)));
    // A public IP address, so no name lookup is needed.
    expect(await parseRecipeFromUrl("https://93.184.215.14/soup")).toEqual({
      success: false,
      error: PAGE_TOO_COMPLEX_MESSAGE,
      method: "none",
    });
  });
});
