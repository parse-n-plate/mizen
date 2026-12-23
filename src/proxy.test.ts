import { describe, expect, it, vi, beforeEach } from "vitest";
import { type NextRequest, NextResponse } from "next/server";
import { proxy, shouldRedirectOAuthRootCallback } from "./proxy";
import { updateSession } from "@/lib/supabase/middleware";
import { PUBLIC_PAGE_PATHS } from "@/lib/public-pages";

vi.mock("@/lib/supabase/middleware", () => ({
  updateSession: vi.fn(),
}));

const flags = vi.hoisted(() => ({ accounts: true }));
vi.mock("@/lib/accounts", () => ({
  get accountsEnabled() {
    return flags.accounts;
  },
}));

const createRequest = (url: string, method = "GET") => {
  const nextUrl = new URL(url);
  return {
    method,
    nextUrl: Object.assign(nextUrl, {
      clone: () => new URL(nextUrl.toString()),
    }),
  } as unknown as Pick<NextRequest, "nextUrl" | "method">;
};

beforeEach(() => {
  vi.clearAllMocks();
  flags.accounts = true;
});

describe("shouldRedirectOAuthRootCallback", () => {
  it("returns false when state is missing", () => {
    expect(shouldRedirectOAuthRootCallback(createRequest("https://example.com/?code=abc"))).toBe(
      false
    );
  });

  it("returns false for non-root paths", () => {
    expect(
      shouldRedirectOAuthRootCallback(
        createRequest("https://example.com/auth/callback?code=abc&state=xyz")
      )
    ).toBe(false);
  });

  it("returns false for non-GET methods", () => {
    expect(
      shouldRedirectOAuthRootCallback(
        createRequest("https://example.com/?code=abc&state=xyz", "POST")
      )
    ).toBe(false);
  });
});

describe("proxy", () => {
  it.each(PUBLIC_PAGE_PATHS.flatMap((path) => [path, `${path}?source=navigation`]))(
    "serves %s without looking up a session",
    async (path) => {
      const response = await proxy(createRequest(`https://example.com${path}`) as never);

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
      expect(updateSession).not.toHaveBeenCalled();
    }
  );

  it.each([
    "/privacy/private",
    "/terms-of-service",
    "/cookbook",
    "/",
    "/api/recipes",
    "/auth/callback",
  ])("keeps the session flow for %s", async (path) => {
    vi.mocked(updateSession).mockResolvedValue(NextResponse.next());
    await proxy(createRequest(`https://example.com${path}`) as never);
    expect(updateSession).toHaveBeenCalledOnce();
  });

  it("redirects root OAuth callback traffic to /auth/callback preserving query params", async () => {
    const request = createRequest("https://example.com/?code=abc&state=xyz");

    const response = await proxy(request as never);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://example.com/auth/callback?code=abc&state=xyz"
    );
    expect(updateSession).not.toHaveBeenCalled();
  });

  it("delegates to updateSession when request is not an OAuth root callback", async () => {
    const request = createRequest("https://example.com/cookbook");
    const delegatedResponse = NextResponse.next();
    vi.mocked(updateSession).mockResolvedValue(delegatedResponse);

    const response = await proxy(request as never);

    expect(updateSession).toHaveBeenCalledTimes(1);
    expect(updateSession).toHaveBeenCalledWith(request);
    expect(response).toBe(delegatedResponse);
  });

  it("serves every page without a session lookup when accounts are off", async () => {
    flags.accounts = false;
    for (const path of ["/", "/recipe", "/cookbook", "/profile", "/?code=abc&state=xyz"]) {
      const response = await proxy(createRequest(`https://example.com${path}`) as never);
      expect(response.headers.get("location")).toBeNull();
    }
    expect(updateSession).not.toHaveBeenCalled();
  });
});
