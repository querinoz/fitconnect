export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/coach",
  "/sessions",
  "/inbox",
  "/my-coach",
  "/profile",
  "/settings",
  "/admin",
  "/insights",
  "/ascend",
  "/achievements",
  "/feed",
  "/map",
  "/train",
  "/coaches",
  "/recovery",
  "/martial-arts",
  "/nutrition",
  "/notifications",
  "/help",
  "/zenith-os",
] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/** Whether middleware should require a Firebase ID cookie on protected routes. */
export function shouldEnforceFirebaseAuth(options: {
  demoMode: boolean;
  firebaseConfigured: boolean;
}): boolean {
  return !options.demoMode && options.firebaseConfigured;
}

/**
 * P1-AUTH fail-closed gate for HTML protected routes.
 * - demo: open (explicit LOCAL_DEMO)
 * - prod + Firebase configured: require session cookie shape
 * - prod + Firebase missing: deny (do not leave dashboards open)
 */
export type ProtectedRouteGate = "open" | "require_firebase" | "auth_unavailable";

export function resolveProtectedRouteGate(options: {
  demoMode: boolean;
  firebaseConfigured: boolean;
}): ProtectedRouteGate {
  if (options.demoMode) return "open";
  if (!options.firebaseConfigured) return "auth_unavailable";
  return "require_firebase";
}

/** @deprecated Identity is Firebase Auth. Kept for existing tests; use shouldEnforceFirebaseAuth. */
export function shouldEnforceSupabaseAuth(options: {
  demoMode: boolean;
  supabaseConfigured: boolean;
}): boolean {
  return shouldEnforceFirebaseAuth({
    demoMode: options.demoMode,
    firebaseConfigured: options.supabaseConfigured,
  });
}

export function hasValidDemoSessionCookie(
  cookieValue: string | undefined | null,
  isAllowedId: (id: string) => boolean
): boolean {
  if (!cookieValue) return false;
  try {
    const id = decodeURIComponent(cookieValue.trim());
    return isAllowedId(id);
  } catch {
    return false;
  }
}

export function hasFirebaseSessionCookie(cookieValue: string | undefined | null): boolean {
  return Boolean(cookieValue && cookieValue.split(".").length === 3);
}

/** Fail-closed: demo only when explicitly set to "true". */
export function isDemoModeEnv(value: string | undefined): boolean {
  // Hard prod guard (see lib/env/demo-production-guard.mjs; production builds also fail with demo on).
  if (process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_VERCEL_ENV === "production") return false;
  return value === "true";
}

export function isFirebaseConfiguredEnv(complete: boolean): boolean {
  return complete;
}

export function isSupabaseConfiguredEnv(
  url: string | undefined,
  key: string | undefined
): boolean {
  return Boolean(url && key);
}
