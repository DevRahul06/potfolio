import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SITE_ROUTE_FOLDERS: Record<string, string> = {
  projects: "Projects",
  blogs: "Blog",
  contact: "Contact",
};

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Let the external API rewrite in next.config.ts handle backend requests.
  // Rewriting these to /site-routes would bypass the same-origin auth proxy.
  if (url.pathname === "/api/v1" || url.pathname.startsWith("/api/v1/")) {
    return NextResponse.next();
  }

  // Keep old shared/bookmarked links working while exposing clean public URLs.
  if (/^\/site-routes(?:\/|$)/i.test(url.pathname)) {
    url.pathname = url.pathname.replace(/^\/site-routes/i, "") || "/";
    return NextResponse.redirect(url, 308);
  }

  if (url.pathname.startsWith("/admin")) {
    if (!url.pathname.startsWith("/admin-routes")) {
      const stripped = url.pathname.replace(/^\/admin/, "") || "/dashboard";
      url.pathname = `/admin-routes${stripped}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  if (!url.pathname.startsWith("/site-routes")) {
    url.pathname = `/site-routes${url.pathname}`;
  }

  const routeMatch = url.pathname.match(
    /^\/site-routes\/(projects|blogs|contact)(?=\/|$)/i,
  );

  if (routeMatch) {
    const folderName = SITE_ROUTE_FOLDERS[routeMatch[1].toLowerCase()];
    url.pathname = url.pathname.replace(
      /^\/site-routes\/[^/]+/i,
      `/site-routes/${folderName}`,
    );
    return NextResponse.rewrite(url);
  }

  if (!request.nextUrl.pathname.startsWith("/site-routes")) {
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)",
  ],
};
