import { describe, expect, it } from "vitest";
import {
  ABOUT_LETTER,
  ABOUT_NOTE,
  ABOUT_SIGNATURE,
  MIZEN_LICENSE_URL,
  MIZEN_REPO_URL,
  NEGI_STUDIO_URL,
  PRODUCT_COPY,
  PRODUCT_FEATURES,
  type CopySegment,
} from "@/lib/product-copy";

const text = (segments: CopySegment[]) =>
  segments.map((s) => (typeof s === "string" ? s : s.text)).join("");

const allCopy = [
  ...Object.values(PRODUCT_COPY),
  ...PRODUCT_FEATURES.flatMap((feature) => [feature.title, feature.body]),
  ...ABOUT_NOTE.map(text),
  ABOUT_LETTER.lead,
  ...[...ABOUT_LETTER.body, ABOUT_LETTER.finePrint].map(text),
].join(" ");

describe("product copy", () => {
  it("presents Mizen as a free tool people can use now", () => {
    expect(allCopy).not.toMatch(/shut down|sunsetting|no longer host|stopped hosting|beta/i);
    expect(PRODUCT_COPY.ctaBody).toMatch(/free/i);
    expect(PRODUCT_COPY.homepageSub).toMatch(/free/i);
    expect(PRODUCT_COPY.ctaButton).toBe("Try it now");
  });

  it("does not call the code open source, since the license is noncommercial", () => {
    expect(allCopy).not.toMatch(/open source/i);
  });

  it("fills complete rows of three features", () => {
    expect(PRODUCT_FEATURES.length % 3).toBe(0);
  });

  it("says plainly that recipes stay in this browser", () => {
    expect(PRODUCT_COPY.storageNotice).toMatch(/only in this browser/i);
  });

  it("links Negi Studio, the code, and the license from the about note", () => {
    const letter = [...ABOUT_LETTER.body, ABOUT_LETTER.finePrint];
    const links = (note: CopySegment[][]) =>
      note
        .flat()
        .filter((s) => typeof s !== "string")
        .map(({ href }) => href);
    for (const note of [ABOUT_NOTE, letter]) {
      expect(links(note)).toEqual(
        expect.arrayContaining([NEGI_STUDIO_URL, MIZEN_REPO_URL, MIZEN_LICENSE_URL])
      );
    }
  });

  it("signs as Gage & Michelle", () => {
    expect(text(ABOUT_SIGNATURE)).toBe("Gage & Michelle");
  });
});
