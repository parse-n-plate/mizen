import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

/** `/about` and `/homepage` show the same page as `/`, which is their canonical address. */
const PAGES = ["/", "/faq", "/changelog", "/links", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl();
  return url ? PAGES.map((path) => ({ url: new URL(path, url).href })) : [];
}
