import { isNormalWebUrl } from "@/lib/extension-save";

const MAX_REDIRECTS = 5;
export const MAX_PAGE_BYTES = 10 * 1024 * 1024;

/** The link, or a page it redirected to, isn't a public web address. */
export class BlockedUrlError extends Error {}

/**
 * Fetches a link someone pasted. Every hop is checked, because a public page can
 * redirect to a private address.
 */
export async function fetchPage(url: string, init: RequestInit): Promise<Response> {
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!isNormalWebUrl(current)) throw new BlockedUrlError("Not a public web address");
    const response = await fetch(current, { ...init, redirect: "manual" });
    const location = response.headers.get("location");
    if (response.status < 300 || response.status >= 400 || !location) return response;
    await response.body?.cancel();
    current = new URL(location, current).href;
  }
  throw new Error("Too many redirects");
}

/** Reads a page as text, and gives up once it is larger than any recipe page should be. */
export async function readPage(response: Response, maxBytes = MAX_PAGE_BYTES): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return html + decoder.decode();
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new Error("Page is too large");
    }
    html += decoder.decode(value, { stream: true });
  }
}
