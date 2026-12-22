import { beforeEach, describe, expect, it } from "vitest";
import {
  IMPORT_TOKEN_COOKIE,
  consumeImport,
  getClientIp,
  getImportLimitConfig,
  importLimitMessage,
  memoryStore,
  readImportToken,
  resetMemoryImportUsage,
} from "@/lib/import-limit";

const TOKEN = "123e4567-e89b-12d3-a456-426614174000";

function request({ token, ip = "203.0.113.5" }: { token?: string; ip?: string } = {}) {
  const headers = new Headers({ "x-forwarded-for": `${ip}, 10.0.0.1` });
  if (token) headers.set("cookie", `other=1; ${IMPORT_TOKEN_COOKIE}=${token}`);
  return new Request("https://mizen.test/api/parse", { method: "POST", headers });
}

beforeEach(() => resetMemoryImportUsage());

describe("import limit config", () => {
  it("limits browser-only copies by default and honors overrides", () => {
    expect(getImportLimitConfig({} as NodeJS.ProcessEnv)).toEqual({
      perBrowser: 10,
      perNetwork: 30,
    });
    expect(
      getImportLimitConfig({
        MIZEN_IMPORTS_PER_BROWSER_PER_DAY: "3",
        MIZEN_IMPORTS_PER_NETWORK_PER_DAY: "0",
      } as unknown as NodeJS.ProcessEnv)
    ).toEqual({ perBrowser: 3, perNetwork: 0 });
    expect(
      getImportLimitConfig({
        MIZEN_IMPORTS_PER_BROWSER_PER_DAY: "nope",
      } as unknown as NodeJS.ProcessEnv).perBrowser
    ).toBe(10);
  });
});

describe("request identity", () => {
  it("uses the first forwarded address", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "198.51.100.1, 10.0.0.1" }))).toBe(
      "198.51.100.1"
    );
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
  });

  it("only accepts well-formed browser tokens", () => {
    expect(readImportToken(`${IMPORT_TOKEN_COOKIE}=${TOKEN}`)).toBe(TOKEN);
    expect(readImportToken(`${IMPORT_TOKEN_COOKIE}=<script>`)).toBeNull();
    expect(readImportToken(null)).toBeNull();
  });
});

describe("consumeImport", () => {
  const options = { config: { perBrowser: 2, perNetwork: 3 }, store: memoryStore };

  it("issues a browser token on first use", async () => {
    const result = await consumeImport(request(), options);
    expect(result.allowed).toBe(true);
    expect(result.newToken).toMatch(/^[a-f0-9-]{36}$/);
    expect((await consumeImport(request({ token: TOKEN }), options)).newToken).toBeNull();
  });

  it("stops a browser at its daily limit", async () => {
    expect((await consumeImport(request({ token: TOKEN }), options)).allowed).toBe(true);
    expect((await consumeImport(request({ token: TOKEN }), options)).allowed).toBe(true);
    const blocked = await consumeImport(request({ token: TOKEN }), options);
    expect(blocked).toMatchObject({ allowed: false, reason: "browser", limit: 2 });
  });

  it("stops a network even when the browser token is reset", async () => {
    for (let i = 0; i < 3; i++) {
      expect((await consumeImport(request(), options)).allowed).toBe(true);
    }
    expect(await consumeImport(request(), options)).toMatchObject({
      allowed: false,
      reason: "network",
    });
    expect((await consumeImport(request({ ip: "198.51.100.9" }), options)).allowed).toBe(true);
  });

  it("does not count a blocked attempt against other limits", async () => {
    await consumeImport(request({ token: TOKEN }), options);
    await consumeImport(request({ token: TOKEN }), options);
    await consumeImport(request({ token: TOKEN }), options); // blocked by browser limit
    // The network has used 2 of 3, so another browser on it still gets one.
    expect((await consumeImport(request(), options)).allowed).toBe(true);
  });

  it("resets the next day", async () => {
    const day1 = new Date("2026-12-21T12:00:00Z");
    const day2 = new Date("2026-12-22T00:00:01Z");
    await consumeImport(request({ token: TOKEN }), { ...options, now: day1 });
    await consumeImport(request({ token: TOKEN }), { ...options, now: day1 });
    expect(
      (await consumeImport(request({ token: TOKEN }), { ...options, now: day1 })).allowed
    ).toBe(false);
    expect(
      (await consumeImport(request({ token: TOKEN }), { ...options, now: day2 })).allowed
    ).toBe(true);
  });

  it("allows everything when limits are off", async () => {
    const off = { config: { perBrowser: 0, perNetwork: 0 }, store: memoryStore };
    for (let i = 0; i < 20; i++) expect((await consumeImport(request(), off)).allowed).toBe(true);
  });

  it("explains the limit in plain words", () => {
    expect(importLimitMessage({ reason: "browser", limit: 10 })).toMatch(/10 recipes today/);
    expect(importLimitMessage({ reason: "network", limit: 30 })).toMatch(/tomorrow/);
  });
});
