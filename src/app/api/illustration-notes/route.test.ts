// @vitest-environment node
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST } from "./route";

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), "notes-"));
  vi.spyOn(process, "cwd").mockReturnValue(folder);
  vi.stubEnv("NODE_ENV", "development");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  rmSync(folder, { recursive: true });
});

const send = (browser = "abc", site = "same-origin") => {
  const body = new FormData();
  body.set("browser", browser);
  body.set("text", "needs a shadow");
  body.set("image", new Blob(["png"]));
  return POST(
    new Request("http://localhost/", { method: "POST", body, headers: { "sec-fetch-site": site } })
  );
};
const saved = () => existsSync(join(folder, ".illustration-notes"));

it("saves the comments and the image", async () => {
  expect((await send()).status).toBe(204);
  const read = (file: string) => readFileSync(join(folder, ".illustration-notes", file), "utf8");
  expect(read("abc.md")).toBe("needs a shadow\n");
  expect(read("abc.png")).toBe("png");
});

it("does nothing outside local development", async () => {
  vi.stubEnv("NODE_ENV", "production");
  expect((await send()).status).toBe(404);
  expect(saved()).toBe(false);
});

it("refuses other sites and file names that leave the folder", async () => {
  expect((await send("abc", "cross-site")).status).toBe(403);
  expect((await send("../abc")).status).toBe(400);
  expect(saved()).toBe(false);
});
