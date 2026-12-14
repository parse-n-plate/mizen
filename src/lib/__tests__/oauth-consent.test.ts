import { describe, expect, it } from "vitest";
import {
  accountDetailsShared,
  consentPath,
  consentViewBeforeDetails,
  consentViewFromDetails,
  displayClientName,
  isSameOriginSubmission,
  parseAuthorizationId,
  parseConsentDecision,
  redirectDisplayHost,
  safeReturnPath,
} from "../oauth-consent";

describe("safeReturnPath", () => {
  it.each(["/", "/cookbook", "/oauth/consent?authorization_id=abc-123", "/r/soup#steps"])(
    "keeps the same-site path %s",
    (path) => {
      expect(safeReturnPath(path)).toBe(path);
    }
  );

  it.each([
    ["an absolute address", "https://evil.example/oauth/consent"],
    ["a scheme-relative address", "//evil.example"],
    ["a backslash host", "/\\evil.example"],
    ["a backslash later in the path", "/ok\\..\\evil"],
    ["a script address", "javascript:alert(1)"],
    ["a path without a leading slash", "oauth/consent"],
    ["a tab that browsers strip", "/\t/evil.example"],
    ["a newline", "/ok\n"],
    ["an empty value", ""],
    ["a non-string", 42],
    ["nothing", undefined],
    ["an overlong value", `/${"a".repeat(3000)}`],
  ])("rejects %s", (_label, value) => {
    expect(safeReturnPath(value)).toBeNull();
  });
});

describe("parseAuthorizationId", () => {
  it("accepts ids and trims whitespace", () => {
    expect(parseAuthorizationId(" 3f2c9a1e-aaaa-bbbb-cccc-1234567890ab ")).toBe(
      "3f2c9a1e-aaaa-bbbb-cccc-1234567890ab"
    );
    expect(parseAuthorizationId("abc_DEF.123~x")).toBe("abc_DEF.123~x");
  });

  it.each([
    undefined,
    null,
    "",
    "   ",
    ["a", "b"],
    "a b",
    "a/b",
    "a?b=c",
    "<script>",
    "a".repeat(256),
  ])("rejects %j", (value) => {
    expect(parseAuthorizationId(value as string | string[] | undefined | null)).toBeNull();
  });
});

describe("consentPath", () => {
  it("builds a return path that passes the same-site check", () => {
    const path = consentPath("abc-123");
    expect(path).toBe("/oauth/consent?authorization_id=abc-123");
    expect(safeReturnPath(path)).toBe(path);
  });
});

describe("redirectDisplayHost", () => {
  it.each([
    ["https://chatgpt.com/connector_platform_oauth_redirect", "chatgpt.com"],
    ["https://claude.ai/api/mcp/auth_callback?x=1", "claude.ai"],
    ["https://user:pass@evil.example:8443/cb", "evil.example:8443"],
    ["http://localhost:33418/callback", "localhost:33418"],
    ["http://127.0.0.1:5000/cb", "127.0.0.1:5000"],
    ["http://plain.example/cb", "plain.example (not encrypted)"],
    ["https://аpple.com/cb", "xn--pple-43d.com"],
    ["cursor://anysphere.cursor-mcp/oauth/callback", "cursor://anysphere.cursor-mcp"],
    ["com.example.app:/oauth", "com.example.app:"],
  ])("shows %s as %s", (uri, expected) => {
    expect(redirectDisplayHost(uri)).toBe(expected);
  });

  it.each([
    "",
    "   ",
    "not a url",
    "/relative",
    "javascript:alert(1)",
    "data:text/html,x",
    null,
    7,
  ])("returns null for %j", (value) => {
    expect(redirectDisplayHost(value)).toBeNull();
  });
});

describe("displayClientName", () => {
  it("keeps ordinary names", () => {
    expect(displayClientName("ChatGPT")).toBe("ChatGPT");
  });

  it("keeps markup as plain characters", () => {
    expect(displayClientName("<b>Claude</b>")).toBe("<b>Claude</b>");
  });

  it("removes control and direction-override characters and collapses whitespace", () => {
    expect(displayClientName("  Chat‮GPT\n\tapp​ ")).toBe("Chat GPT app");
  });

  it("shortens very long names", () => {
    const name = displayClientName("a".repeat(500));
    expect(name).toHaveLength(80);
    expect(name.endsWith("…")).toBe(true);
  });

  it.each([undefined, null, "", "   ", "​", 12])("falls back for %j", (value) => {
    expect(displayClientName(value)).toBe("An unnamed app");
  });
});

describe("accountDetailsShared", () => {
  it("lists the details each scope shares", () => {
    expect(accountDetailsShared("openid email profile phone")).toEqual([
      "email address",
      "name and profile picture",
      "phone number",
    ]);
    expect(accountDetailsShared("email")).toEqual(["email address"]);
  });

  it("lists nothing for unknown or missing scopes", () => {
    expect(accountDetailsShared("openid")).toEqual([]);
    expect(accountDetailsShared("")).toEqual([]);
    expect(accountDetailsShared(undefined)).toEqual([]);
  });
});

describe("isSameOriginSubmission", () => {
  const url = "https://mizen.example/oauth/consent/decision";

  it("allows a submission from the same site", () => {
    expect(isSameOriginSubmission(url, "https://mizen.example", "same-origin")).toBe(true);
    expect(isSameOriginSubmission(url, "https://mizen.example", null)).toBe(true);
  });

  it.each([
    ["another site", "https://evil.example", "cross-site"],
    ["a missing origin", null, null],
    ["an opaque origin", "null", null],
    ["a sibling subdomain", "https://mizen.example", "same-site"],
    ["a different scheme", "http://mizen.example", null],
  ])("blocks %s", (_label, origin, fetchSite) => {
    expect(isSameOriginSubmission(url, origin, fetchSite)).toBe(false);
  });

  it("blocks when the request address cannot be read", () => {
    expect(isSameOriginSubmission("nope", "https://mizen.example", null)).toBe(false);
  });
});

describe("parseConsentDecision", () => {
  it("accepts only the known decisions", () => {
    expect(parseConsentDecision("approve")).toBe("approve");
    expect(parseConsentDecision("deny")).toBe("deny");
    expect(parseConsentDecision("switch-account")).toBe("switch-account");
    expect(parseConsentDecision("APPROVE")).toBeNull();
    expect(parseConsentDecision(null)).toBeNull();
  });
});

describe("consentViewBeforeDetails", () => {
  it("shows the invalid state without Supabase or without an id", () => {
    expect(
      consentViewBeforeDetails({ configured: false, authorizationId: "abc", signedIn: true })
    ).toEqual({ kind: "invalid" });
    expect(
      consentViewBeforeDetails({ configured: true, authorizationId: null, signedIn: true })
    ).toEqual({ kind: "invalid" });
  });

  it("shows the expired state after a failed decision", () => {
    expect(
      consentViewBeforeDetails({
        configured: true,
        authorizationId: "abc",
        signedIn: true,
        failed: true,
      })
    ).toEqual({ kind: "expired" });
  });

  it("asks a signed-out person to sign in and return to the same request", () => {
    expect(
      consentViewBeforeDetails({ configured: true, authorizationId: "abc", signedIn: false })
    ).toEqual({ kind: "sign-in", returnTo: "/oauth/consent?authorization_id=abc" });
  });

  it("continues to the request details when signed in", () => {
    expect(
      consentViewBeforeDetails({ configured: true, authorizationId: "abc", signedIn: true })
    ).toBeNull();
  });
});

describe("consentViewFromDetails", () => {
  const details = {
    authorization_id: "abc",
    redirect_uri: "https://chatgpt.com/callback",
    client: { id: "1", name: "ChatGPT", uri: "", logo_uri: "" },
    user: { id: "u1", email: "cook@example.com" },
    scope: "email",
  };

  it("shows the expired state on an error or an empty answer", () => {
    expect(consentViewFromDetails({ data: null, error: new Error("gone") }, null)).toEqual({
      kind: "expired",
    });
    expect(consentViewFromDetails({ data: null, error: null }, null)).toEqual({ kind: "expired" });
    expect(consentViewFromDetails({ data: {}, error: null }, null)).toEqual({ kind: "expired" });
  });

  it("continues straight on when the app was approved before", () => {
    expect(
      consentViewFromDetails(
        { data: { redirect_url: "https://chatgpt.com/callback?code=1" }, error: null },
        null
      )
    ).toEqual({ kind: "redirect", url: "https://chatgpt.com/callback?code=1" });
  });

  it("shows the approval screen with cleaned details", () => {
    expect(consentViewFromDetails({ data: details, error: null }, "other@example.com")).toEqual({
      kind: "approve",
      authorizationId: "abc",
      clientName: "ChatGPT",
      returnHost: "chatgpt.com",
      email: "cook@example.com",
      accountDetails: ["email address"],
    });
  });

  it("copes with missing client, user, and address", () => {
    expect(
      consentViewFromDetails(
        { data: { authorization_id: "abc", redirect_uri: "nope" }, error: null },
        "me@example.com"
      )
    ).toEqual({
      kind: "approve",
      authorizationId: "abc",
      clientName: "An unnamed app",
      returnHost: null,
      email: "me@example.com",
      accountDetails: [],
    });
  });
});
