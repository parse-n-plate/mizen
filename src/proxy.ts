import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { NextResponse } from "next/server";
import { isPublicPage } from "@/lib/public-pages";
import { accountsEnabled } from "@/lib/accounts";

export function shouldRedirectOAuthRootCallback(request: Pick<NextRequest, "method" | "nextUrl">) {
  return (
    request.method === "GET" &&
    request.nextUrl.pathname === "/" &&
    request.nextUrl.searchParams.has("code") &&
    request.nextUrl.searchParams.has("state")
  );
}

export async function proxy(request: NextRequest) {
  // Supabase may redirect OAuth codes to the root URL if the callback URL
  // isn't in the dashboard allowlist. Forward them to the proper handler.
  if (accountsEnabled && shouldRedirectOAuthRootCallback(request)) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/callback";
    return NextResponse.redirect(url);
  }

  // Standalone public pages do not read protected data or need a session refresh.
  if (isPublicPage(request.nextUrl.pathname)) return NextResponse.next();

  // Agents authenticate to the MCP endpoint with their own token, not a browser session, and
  // read its sign-in details without any credentials.
  const { pathname } = request.nextUrl;
  if (pathname === "/api/mcp" || pathname.startsWith("/.well-known/")) return NextResponse.next();

  // Without accounts, every page is open and there is no session to refresh.
  if (!accountsEnabled) return NextResponse.next();

  return await updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
