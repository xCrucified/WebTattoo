import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, isValidSessionToken } from "@/lib/auth";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, localePath, stripLocale } from "@/lib/i18n/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return guardAdmin(request);
  return routeLocale(request);
}

async function guardAdmin(request: NextRequest) {
  const isAuthenticated = await isValidSessionToken(request.cookies.get(ADMIN_COOKIE)?.value);
  const isLoginPage = request.nextUrl.pathname.startsWith("/admin/login");

  if (!isAuthenticated && !isLoginPage) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (isAuthenticated && isLoginPage) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

// Pages live in app/[lang]. Polish is served without a prefix, so "/" is
// rewritten to "/pl" behind the scenes; "/en" and "/uk" match directly.
function routeLocale(request: NextRequest) {
  const url = request.nextUrl.clone();
  const prefix = url.pathname.split("/")[1];

  // One address per page: /pl/... is the same as /...
  if (prefix === DEFAULT_LOCALE) {
    url.pathname = stripLocale(url.pathname);
    return NextResponse.redirect(url, 308);
  }
  if (isLocale(prefix)) return NextResponse.next();

  // Returning visitors who picked another language get it on plain links too.
  // Only for page loads: a form submission must reach the page it came from.
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (request.method === "GET" && isLocale(saved) && saved !== DEFAULT_LOCALE) {
    url.pathname = localePath(saved, url.pathname);
    return NextResponse.redirect(url);
  }

  url.pathname = `/${DEFAULT_LOCALE}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except Next.js/Vercel internals and files (anything with a dot).
  matcher: ["/((?!_next/|_vercel/|.*\\..*).*)"],
};
