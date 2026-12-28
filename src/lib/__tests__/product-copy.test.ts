import { describe, expect, it } from "vitest";
import {
  ABOUT_NOTE,
  ABOUT_SIGNERS,
  MIZEN_LICENSE_URL,
  MIZEN_REPO_URL,
  NEGI_STUDIO_URL,
  PRODUCT_COPY,
  EXAMPLES_COPY,
  STEPS_COPY,
  type CopySegment,
} from "@/lib/product-copy";

const text = (segments: CopySegment[]) =>
  segments.map((s) => (typeof s === "string" ? s : s.text)).join("");

const allCopy = [
  ...Object.values(PRODUCT_COPY),
  ...Object.values(STEPS_COPY).flatMap(({ heading, body }) => [heading, body]),
  ...Object.values(EXAMPLES_COPY),
  ...ABOUT_NOTE.map(text),
].join(" ");

describe("product copy", () => {
  it("presents Mizen as a free tool people can use now", () => {
    expect(allCopy).not.toMatch(/shut down|sunsetting|no longer host|stopped hosting|beta/i);
    expect(PRODUCT_COPY.ctaBody).toMatch(/free/i);
    expect(PRODUCT_COPY.heroHeading).toMatch(/free recipe app/i);
    expect(PRODUCT_COPY.ctaButton).toBe("Try it now");
  });

  it("does not call the code open source, since the license is noncommercial", () => {
    expect(allCopy).not.toMatch(/open source/i);
  });

  it("says plainly that recipes stay in this browser", () => {
    expect(PRODUCT_COPY.storageNotice).toMatch(/only in this browser/i);
  });

  it("links Negi Studio, the code, and the license from the about note", () => {
    const links = ABOUT_NOTE.flat().flatMap((s) => (typeof s === "string" ? [] : (s.href ?? [])));
    expect(links).toEqual(
      expect.arrayContaining([NEGI_STUDIO_URL, MIZEN_REPO_URL, MIZEN_LICENSE_URL])
    );
  });

  it("explains the license in plain language", () => {
    expect(allCopy).not.toMatch(/polyform|noncommercial/i);
  });

  it("signs as Gage and Michelle", () => {
    expect(ABOUT_SIGNERS.map((signer) => signer.text)).toEqual(["Gage", "Michelle"]);
  });
});
