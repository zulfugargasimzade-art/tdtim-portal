import { NextResponse, type NextRequest } from "next/server";

const SUPPORTED_LOCALES = ["tr", "az", "en", "ru", "kk", "uz"] as const;
const LOCALE_COOKIE = "tdtim_locale";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Root redirect preserving user's saved locale cookie
  if (pathname === "/") {
    const saved = request.cookies.get(LOCALE_COOKIE)?.value;
    const target =
      saved && (SUPPORTED_LOCALES as readonly string[]).includes(saved)
        ? saved
        : "tr";
    const url = request.nextUrl.clone();
    url.pathname = `/${target}`;
    return NextResponse.redirect(url);
  }

  // Persist locale cookie whenever browsing /{locale}/...
  const segments = pathname.split("/");
  const first = segments[1];
  if (first && (SUPPORTED_LOCALES as readonly string[]).includes(first)) {
    const res = NextResponse.next();
    if (request.cookies.get(LOCALE_COOKIE)?.value !== first) {
      res.cookies.set(LOCALE_COOKIE, first, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/(tr|az|en|ru|kk|uz)/:path*", "/(tr|az|en|ru|kk|uz)"],
};
