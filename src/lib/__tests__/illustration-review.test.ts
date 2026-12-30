import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { STARTERS } from "@/lib/illustration-maker";
import { editsText, reviewItems, statusOf, type Review } from "@/lib/illustration-review";

const review = (version: string, change: Partial<Review> = {}): Review => ({
  verdict: "accept",
  note: "",
  version,
  at: "",
  ...change,
});

it("lists every icon once, with a version that follows its exported file", async () => {
  const items = await reviewItems();
  expect(items.map(({ id }) => id).sort()).toEqual(STARTERS.map(({ from }) => from).sort());
  for (const { id, version } of items) {
    const file = readFileSync(`public/assets/illustrations/${id}.svg`);
    expect(version).toBe(createHash("sha1").update(file).digest("hex").slice(0, 8));
  }
});

it("asks for another look once an icon has changed", async () => {
  const [item] = await reviewItems();
  expect(statusOf(item, {})).toBe("todo");
  expect(statusOf(item, { [item.id]: review(item.version) })).toBe("accept");
  expect(statusOf(item, { [item.id]: review("00000000") })).toBe("todo");
});

it("copies only what is still marked to edit", async () => {
  const [first, second, third] = await reviewItems();
  expect(
    editsText([first, second, third], {
      [first.id]: review(first.version, { verdict: "edit", note: "Too thin" }),
      [second.id]: review(second.version),
      [third.id]: review("00000000", { verdict: "edit", note: "Already changed" }),
    })
  ).toBe(`- ${first.icon.name} (${first.id}): Too thin`);
});
