import { NextResponse, type NextRequest } from "next/server";
import { nextWithSearch } from "@/lib/auth/next-path";
import { resolveLang, STORAGE_KEY } from "@/lib/i18n/server";
import { SUPPORTED_LANGS, type Lang } from "@/lib/i18n";
import { LANDING_ROUTE_PREFIX } from "@/lib/landing/landing-path";
import {
  isDemoModeEnv,
  resolveProtectedRouteGate,
  hasFirebaseSessionCookie,
  isProtectedPath,
} from "@/lib/auth/middleware-auth";
import { isFirebaseWebConfigured } from "@/lib/firebase/config";
import { FIREBASE_ID_COOKIE } from "@/lib/auth/session-cookie";

function isLang(value: string | null): value is Lang {
  return value !== null && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

const LANG_COOKIE = { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" as const };

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const langParam = request.nextUrl.searchParams.get("lang");

  // `/` is served by the landing prerendered for the visitor's language (app/landing/[lang]).
  // The URL stays `/`; `?lang=` (the hreflang alternates) wins, then the cookie, then Accept-Language.
  if (pathname === "/") {
    const explicit = langParam && isLang(langParam) ? langParam : null;
    const lang = explicit ?? resolveLang(request.cookies.get(STORAGE_KEY)?.value, request.headers.get("accept-language"));
    const target = request.nextUrl.clone();
    target.pathname = `${LANDING_ROUTE_PREFIX}${lang}`;
    target.searchParams.delete("lang");
    const response = NextResponse.rewrite(target);
    if (explicit) response.cookies.set(STORAGE_KEY, explicit, LANG_COOKIE);
    response.headers.set("Vary", "Cookie, Accept-Language");
    return response;
  }

  // The per-language route is an implementation detail, not a public URL.
  if (pathname.startsWith(LANDING_ROUTE_PREFIX)) {
    const lang = pathname.slice(LANDING_ROUTE_PREFIX.length).replace(/\/$/, "");
    const home = request.nextUrl.clone();
    home.pathname = "/";
    home.search = isLang(lang) ? `?lang=${lang}` : "";
    return NextResponse.redirect(home);
  }

  if (langParam && isLang(langParam)) {
    const clean = request.nextUrl.clone();
    clean.searchParams.delete("lang");
    const response = NextResponse.redirect(clean);
    response.cookies.set(STORAGE_KEY, langParam, LANG_COOKIE);
    return response;
  }

  if (!isProtectedPath(pathname)) return NextResponse.next();

  const demoMode = isDemoModeEnv(process.env.NEXT_PUBLIC_DEMO_MODE);
  const firebaseConfigured = isFirebaseWebConfigured();
  const gate = resolveProtectedRouteGate({ demoMode, firebaseConfigured });

  if (gate === "open") {
    return NextResponse.next();
  }

  if (gate === "auth_unavailable") {
    const signIn = new URL("/signin", request.url);
    signIn.searchParams.set("next", nextWithSearch(pathname, request.nextUrl.search));
    signIn.searchParams.set("error", "auth_not_configured");
    return NextResponse.redirect(signIn);
  }

  const firebaseCookie = request.cookies.get(FIREBASE_ID_COOKIE)?.value;
  if (hasFirebaseSessionCookie(firebaseCookie)) {
    return NextResponse.next();
  }

  // SECURITY: demo-session cookie is NOT an auth factor when Firebase gate is on.
  const signIn = new URL("/signin", request.url);
  signIn.searchParams.set("next", nextWithSearch(pathname, request.nextUrl.search));
  return NextResponse.redirect(signIn);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|webmanifest|js|mjs|css|woff2)$|api/).*)"
  ]
};
