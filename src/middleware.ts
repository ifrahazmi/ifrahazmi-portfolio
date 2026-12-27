import { NextResponse, type NextRequest } from "next/server";
import { canonicalRedirectFor, robotsHeaderFor } from "@/lib/seo";

/**
 * Applies the X-Robots-Tag allowlist to every HTML route and API route, and
 * sends bare-apex / plain-HTTP requests for the portfolio host to the single
 * canonical origin (https://www.ifrahazmi.co.uk).
 *
 * Static files (anything with a file extension, plus /_next/static and
 * /_next/image) skip this middleware; they are assets, not pages.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const redirectTarget = canonicalRedirectFor(
    request.headers.get("host"),
    request.headers.get("x-forwarded-proto"),
    pathname,
    search,
  );
  if (redirectTarget) {
    return NextResponse.redirect(redirectTarget, 308);
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", robotsHeaderFor(pathname));
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
