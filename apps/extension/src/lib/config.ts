/** Origins the extension may talk to. Mirrors manifest host_permissions (see build.mjs). */
export const PRODUCTION_ORIGIN = "https://fitconnect-phi.vercel.app";
export const DEV_ORIGIN = "http://localhost:3002";

export type Environment = "production" | "development";

export function originFor(env: Environment, devBuild: boolean): string {
  return env === "development" && devBuild ? DEV_ORIGIN : PRODUCTION_ORIGIN;
}

/** Only the two known FitConnect origins are ever used; anything else falls back to production. */
export function isAllowedOrigin(origin: string, devBuild: boolean): boolean {
  if (origin === PRODUCTION_ORIGIN) return true;
  return devBuild && origin === DEV_ORIGIN;
}

/** Paths the popup may open in a tab. Keeps deep links on the FitConnect origin. */
export const OPENABLE_PATHS = ["/dashboard", "/train", "/notifications", "/signin", "/settings", "/feed"] as const;

export function webUrl(origin: string, path: string, params?: Record<string, string>): string {
  const base = new URL(origin);
  const clean = path.startsWith("/") ? path : `/${path}`;
  const allowed = OPENABLE_PATHS.some((p) => clean === p || clean.startsWith(`${p}?`));
  const url = new URL(allowed ? clean : "/dashboard", base);
  if (url.origin !== base.origin) return new URL("/dashboard", base).toString();
  for (const [k, v] of Object.entries(params ?? {})) url.searchParams.set(k, v);
  return url.toString();
}

export function sessionActionUrl(origin: string, action: "start" | "pause"): string {
  return webUrl(origin, "/train", { fc_action: action, fc_source: "extension" });
}
