import { describe, expect, it } from "vitest";
import {
  ABOUT_NOTE,
  ABOUT_SIGNERS,
  NEGI_STUDIO_URL,
  PRODUCT_COPY,
  STEPS_COPY,
  type CopySegment,
} from "@/lib/product-copy";

const text = (segments: CopySegment[]) =>
  segments.map((s) => (typeof s === "string" ? s : s.text)).join("");

const allCopy = [
  ...Object.values(PRODUCT_COPY),
  ...Object.values(STEPS_COPY).map(({ heading }) => heading),
  ...ABOUT_NOTE.map(text),
].join(" ");

const aboutLinks = ABOUT_NOTE.flat().flatMap((s) => (typeof s === "string" ? [] : (s.href ?? [])));

describe("product copy", () => {
  it("presents Mizen as a free tool people can use now", () => {
    expect(allCopy).not.toMatch(/shut down|sunsetting|no longer host|stopped hosting|beta/i);
    expect(PRODUCT_COPY.ctaBody).toMatch(/free/i);
    expect(PRODUCT_COPY.heroHeading).toMatch(/recipe app/i);
    expect(PRODUCT_COPY.ctaButton).toBe("Try it now");
  });

  it("does not point people to the code", () => {
    expect(allCopy).not.toMatch(/open source|\bcode\b|github|host your own|license/i);
    expect(aboutLinks.join(" ")).not.toMatch(/github\.com/i);
  });

  it("says plainly that recipes stay in this browser", () => {
    expect(PRODUCT_COPY.storageNotice).toMatch(/only in this browser/i);
  });

  it("links Negi Studio from the about note", () => {
    expect(aboutLinks).toContain(NEGI_STUDIO_URL);
  });

  it("signs as Gage and Michelle", () => {
    expect(ABOUT_SIGNERS.map((signer) => signer.text)).toEqual(["Gage", "Michelle"]);
  });
});
