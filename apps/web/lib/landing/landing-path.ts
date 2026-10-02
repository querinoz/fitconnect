/**
 * `/` is served by the prerendered `/landing/<lang>` pages (middleware rewrite, see middleware.ts).
 * Anything that treats the marketing landing specially must accept both spellings: the browser URL
 * is `/`, while the prerender (and the server render of a rewrite) sees `/landing/<lang>`.
 */
export const LANDING_ROUTE_PREFIX = "/landing/";

export function isLandingPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  if (pathname === "/") return true;
  return /^\/landing\/[a-z]{2}\/?$/.test(pathname);
}
