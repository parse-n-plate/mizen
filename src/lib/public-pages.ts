export const PUBLIC_PAGE_PATHS = [
  "/about",
  "/homepage",
  "/privacy",
  "/terms",
  "/faq",
  "/links",
  "/changelog",
] as const;

export function isPublicPage(pathname: string): boolean {
  return PUBLIC_PAGE_PATHS.some((path) => path === pathname);
}
