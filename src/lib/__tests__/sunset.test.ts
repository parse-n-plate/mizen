import { describe, expect, it } from "vitest";
import {
  MIZEN_LICENSE_URL,
  MIZEN_REPO_URL,
  MIZEN_SELF_HOST_GUIDE_URL,
  SUNSET_COPY,
  SUNSET_NOTE,
  SUNSET_NOTE_SIGNATURE,
  type SunsetNoteSegment,
} from "@/lib/sunset";

const text = (segments: SunsetNoteSegment[]) =>
  segments.map((s) => (typeof s === "string" ? s : s.text)).join("");

describe("SUNSET_NOTE", () => {
  it("matches the requested copy word for word, paragraph by paragraph", () => {
    expect(SUNSET_NOTE.map(text)).toEqual([
      "Mizen started to improve our frustrations with the online recipe experience, which has devolved into intentionally long reads to allow cooks to be bombarded with pop-up ads.",
      "We set out to create a better cooking experience for home cooks. The name comes from mise en place and zen, which pretty much sums up how we wanted cooking at home to feel.",
      "From prep to plate, we hope Mizen made cooking calm, organized, and playful! We couldn’t have done it without the help of many friends and family who tested and contributed to the build, as well as Negi’s first-ever project.",
      "Thank you to everyone who cooked with Mizen. The code is public, so you can try it out on your own whenever you like. Negi will keep building projects that help people keep doing what they love.",
      "Keep cooking \u{1F9D1}\u{1F3FC}‍\u{1F373}!",
    ]);
  });

  it("links mise en place and zen to Wikipedia and Negi to its site", () => {
    const links = SUNSET_NOTE.flat()
      .filter((s) => typeof s !== "string")
      .map(({ text, href }) => [text, href]);
    expect(links).toEqual([
      ["mise en place", "https://en.wikipedia.org/wiki/Mise_en_place"],
      ["zen", "https://en.wikipedia.org/wiki/Zen"],
      ["Negi", "https://negi.studio/"],
    ]);
  });

  it("signs as Gage & Michelle without the old em dash", () => {
    expect(text(SUNSET_NOTE_SIGNATURE)).toBe("Gage & Michelle");
  });
});

describe("SUNSET_COPY", () => {
  it("points people to self-hosting instead of a hosted service", () => {
    const all = [SUNSET_COPY.heading, ...SUNSET_COPY.whatHappensNow.map(text)].join(" ");
    expect(all).not.toMatch(/shut down|sunsetting|beta|open source|stopped hosting/i);

    const links = SUNSET_COPY.whatHappensNow
      .flat()
      .filter((s) => typeof s !== "string")
      .map(({ href }) => href);
    expect(links).toEqual([MIZEN_REPO_URL, MIZEN_SELF_HOST_GUIDE_URL, MIZEN_LICENSE_URL]);
  });
});
