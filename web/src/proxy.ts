import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale } from "@/lib/i18n";

/** Indonesia tampil tanpa awalan, jadi /tentang diarahkan ke halaman internal /id/tentang. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = url;

  if (pathname === `/${defaultLocale}` || pathname.startsWith(`/${defaultLocale}/`)) {
    url.pathname = pathname.slice(defaultLocale.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!api/|_next/|images/|.*\\.(?:ico|png|xml|txt|webmanifest)$).*)"],
};
