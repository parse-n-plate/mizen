import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn(), dismiss: vi.fn() }),
}));

// The server path; browser-only deletes are covered at the end of this file.
vi.mock("@/lib/accounts", () => ({ accountsEnabled: true }));

import {
  UNDO_WINDOW_MS,
  flushRecipeDeletes,
  getHiddenRecipeIds,
  scheduleRecipeDelete,
  subscribeHiddenRecipes,
} from "@/lib/delete-recipe";

const fetchMock = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(async () => {
  await flushRecipeDeletes();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("scheduleRecipeDelete", () => {
  it("hides the recipe right away and deletes it after the undo window", async () => {
    scheduleRecipeDelete("a");

    expect(getHiddenRecipeIds().has("a")).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/recipes/a", {
      method: "DELETE",
      keepalive: false,
    });
    expect(getHiddenRecipeIds().has("a")).toBe(true);
  });

  it("undo shows the recipe again and sends nothing", async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeHiddenRecipes(listener);
    const scheduled = scheduleRecipeDelete("b");

    expect(scheduled.undo()).toBe(true);
    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS * 2);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(getHiddenRecipeIds().has("b")).toBe(false);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("undo after the delete was sent does nothing", async () => {
    const scheduled = scheduleRecipeDelete("c");
    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(scheduled.undo()).toBe(false);
    expect(getHiddenRecipeIds().has("c")).toBe(true);
  });

  it("flush sends the delete immediately, once", async () => {
    const scheduled = scheduleRecipeDelete("d");

    await scheduled.flush();
    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("flushRecipeDeletes sends every waiting delete with keepalive", async () => {
    scheduleRecipeDelete("e");
    scheduleRecipeDelete("f");

    await flushRecipeDeletes(true);

    expect(fetchMock.mock.calls.map((call) => call[0])).toEqual([
      "/api/recipes/e",
      "/api/recipes/f",
    ]);
    expect(fetchMock.mock.calls[0][1]).toEqual({ method: "DELETE", keepalive: true });
  });

  it("restores the recipe and reports the error when the request fails", async () => {
    fetchMock.mockResolvedValue({ ok: false });
    const onError = vi.fn();
    scheduleRecipeDelete("g", { onError });

    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(onError).toHaveBeenCalledTimes(1);
    expect(getHiddenRecipeIds().has("g")).toBe(false);
  });

  it("restores the recipe when the network request throws", async () => {
    fetchMock.mockRejectedValue(new Error("offline"));
    const onError = vi.fn();
    scheduleRecipeDelete("h", { onError });

    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(onError).toHaveBeenCalledTimes(1);
    expect(getHiddenRecipeIds().has("h")).toBe(false);
  });

  it("keeps separate deletes independent", async () => {
    const first = scheduleRecipeDelete("i");
    scheduleRecipeDelete("j");

    first.undo();
    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/recipes/j");
    expect(getHiddenRecipeIds().has("i")).toBe(false);
    expect(getHiddenRecipeIds().has("j")).toBe(true);
  });
});

describe("without accounts", () => {
  it("removes the recipe from this browser after the undo window, with no request", async () => {
    vi.resetModules();
    vi.doMock("@/lib/accounts", () => ({ accountsEnabled: false }));
    const deleteLocalRecipe = vi.fn();
    vi.doMock("@/lib/local-recipes", () => ({ deleteLocalRecipe }));
    vi.stubGlobal("localStorage", {});
    vi.stubGlobal("window", new EventTarget());
    const local = await import("@/lib/delete-recipe");

    local.scheduleRecipeDelete("undone").undo();
    local.scheduleRecipeDelete("gone");
    expect(deleteLocalRecipe).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(UNDO_WINDOW_MS);

    expect(deleteLocalRecipe.mock.calls.map((call) => call[1])).toEqual(["gone"]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
