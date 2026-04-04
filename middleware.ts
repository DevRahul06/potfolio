import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_SUBDOMAINS = ["admin"];

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get("host") ?? "";

  const hostNoPort = host.split(":")[0];
  const subdomain = hostNoPort.split(".")[0];
  const isAdmin = ADMIN_SUBDOMAINS.includes(subdomain);

  if (isAdmin) {
    // Always rewrite to admin-routes if not already rewritten internally
    if (!url.pathname.startsWith("/admin-routes")) {
      url.pathname = `/admin-routes${url.pathname === "/" ? "/dashboard" : url.pathname}`;
      return NextResponse.rewrite(url);
    }
  } else {
    if (!url.pathname.startsWith("/site-routes")) {
      url.pathname = `/site-routes${url.pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)",
  ],
};