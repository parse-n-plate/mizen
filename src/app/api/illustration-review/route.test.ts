// @vitest-environment node
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GET, POST } from "./route";

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "review-"));
  vi.spyOn(process, "cwd").mockReturnValue(folder);
  vi.stubEnv("NODE_ENV", "development");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true });
});

const review = { verdict: "edit", note: "Thicker stem", version: "0a1b2c3d", at: "2026-12-30" };
const send = (body: unknown, site = "same-origin") =>
  POST(
    new Request("http://localhost/", {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "sec-fetch-site": site },
    })
  );
const saved = async () => (await GET()).json();

it("keeps each choice and takes one back", async () => {
  expect(await saved()).toEqual({});
  await send({ id: "leek", review });
  await send({ id: "kale", review: { ...review, verdict: "accept", note: "" } });
  expect(Object.keys(await saved())).toEqual(["leek", "kale"]);
  expect((await send({ id: "kale", review: null })).status).toBe(204);
  expect(await saved()).toEqual({ leek: review });
});

it("refuses other sites and choices it does not know", async () => {
  expect((await send({ id: "leek", review }, "cross-site")).status).toBe(403);
  expect((await send({ id: "../leek", review })).status).toBe(400);
  expect((await send({ id: "leek", review: { ...review, verdict: "maybe" } })).status).toBe(400);
  expect((await send("nonsense")).status).toBe(400);
  expect(await saved()).toEqual({});
});

it("does nothing outside local development", async () => {
  vi.stubEnv("NODE_ENV", "production");
  expect((await GET()).status).toBe(404);
  expect((await send({ id: "leek", review })).status).toBe(404);
});
