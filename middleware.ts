import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_SUBDOMAINS = ["admin"];
const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get("host") ?? "";
  const hostNoPort = host.split(":")[0];

  // ── local dev: use searchParam ?subdomain=admin for testing
  const isLocalhost = hostNoPort === "localhost" || hostNoPort === "127.0.0.1";

  let subdomain = "";
  if (isLocalhost) {
    // test via: localhost:3000?subdomain=admin
    subdomain = url.searchParams.get("subdomain") ?? "";
  } else {
    // e.g. admin.yourdomain.com → "admin"
    subdomain = hostNoPort.replace(`.${ROOT_DOMAIN}`, "");
  }

  const isAdmin = ADMIN_SUBDOMAINS.includes(subdomain);

  if (isAdmin) {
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