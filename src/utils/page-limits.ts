import * as cheerio from "cheerio";

// Real recipe pages stay far below these: about 30 levels and 15,000 nodes.
// A small page built to be extremely nested can otherwise keep the server busy
// for many seconds.
export const MAX_PAGE_DEPTH = 500;
export const MAX_PAGE_NODES = 100_000;

export const PAGE_TOO_COMPLEX_MESSAGE =
  "This page is too large to import. Try copying the recipe text and pasting it instead.";

type PageNode = { children?: PageNode[] };

/** Whether the page has too many elements, or nests them too deeply, to read quickly. */
export function isPageTooComplex(html: string): boolean {
  let level: PageNode[] = [cheerio.load(html).root()[0] as PageNode];
  let nodes = 0;

  for (let depth = 0; level.length > 0; depth++) {
    nodes += level.length;
    if (depth > MAX_PAGE_DEPTH || nodes > MAX_PAGE_NODES) return true;
    level = level.flatMap((node) => node.children ?? []);
  }
  return false;
}
