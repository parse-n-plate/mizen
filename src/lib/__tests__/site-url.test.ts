import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("search engine files", () => {
  it("use the domain Vercel gives this copy", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "recipes.test");
    expect(robots().sitemap).toBe("https://recipes.test/sitemap.xml");
    expect(sitemap()[0].url).toBe("https://recipes.test/");
  });

  it("leave addresses out when the domain isn't known", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", undefined);
    expect(robots()).not.toHaveProperty("sitemap");
    expect(sitemap()).toEqual([]);
  });
});
