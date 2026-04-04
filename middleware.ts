import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  if (url.pathname.startsWith("/admin")) {
    if (!url.pathname.startsWith("/admin-routes")) {
      // /admin → /admin-routes/dashboard
      // /admin/users → /admin-routes/users
      const stripped = url.pathname.replace(/^\/admin/, "") || "/dashboard";
      url.pathname = `/admin-routes${stripped}`;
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