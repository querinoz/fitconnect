import { isProtectedPath } from "@/lib/auth/middleware-auth";
import { isLandingPath } from "@/lib/landing/landing-path";
import { shouldReduceMotion } from "@/lib/motion/should-reduce-motion";

/** Once per browser profile. sessionStorage replayed the splash in every new window. */
export const INTRO_STORAGE_KEY = "fc-intro-seen";
export const INTRO_MS = 3200;

export function isInstalledPwa(): boolean {
  if (typeof window === "undefined") return false;
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone;
  if (standalone === true) return true;
  return window.matchMedia("(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)").matches;
}

/**
 * Desktop marketing pages keep Lenis. Authenticated app routes use native scrolling:
 * Lenis duration 1.15 makes wheel scrolling feel late on purpose.
 */
export function shouldUseSmoothScroll(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return !isProtectedPath(pathname);
}

/**
 * First browser visit still plays the 3.2s intro.
 * Installed PWAs and returning browsers (localStorage) skip it.
 */
export function shouldPlayIntroSplash(pathname: string | null | undefined): boolean {
  if (typeof window === "undefined") return false;
  if (!pathname || isLandingPath(pathname) || pathname === "/ios") return false;
  if (shouldReduceMotion()) return false;
  if (isInstalledPwa()) return false;
  try {
    if (window.localStorage.getItem(INTRO_STORAGE_KEY)) return false;
  } catch {
    /* private mode still shows the intro once */
  }
  return true;
}

export function markIntroSeen(): void {
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    /* private mode */
  }
}
