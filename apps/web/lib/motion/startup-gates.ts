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
    // Only a finished intro ("1") counts. A pending token is cleared by
    // storage wipes and must not skip the splash on the next load.
    if (window.localStorage.getItem(INTRO_STORAGE_KEY) === "1") return false;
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

/**
 * Runs at the top of <body>, before paint and before the React bundle.
 * Inserts `.fc-intro-splash` on the first visit to `/signin` so the intro is
 * already on screen when `load` fires. Other routes keep the React splash,
 * which starts after hydration and must not cover marketing screenshots.
 * Returning browsers, reduced motion and installed PWAs insert nothing.
 * The clock starts at `load`, then yields once so a reload already queued
 * can unload the document before we persist "1".
 */
export function introBootstrapScript(): string {
  return `(function(){try{var KEY=${JSON.stringify(INTRO_STORAGE_KEY)};var path=location.pathname||"";if(path!=="/signin")return;var motion=localStorage.getItem("fitconnect:motion");var osReduced=matchMedia("(prefers-reduced-motion: reduce)").matches;if(motion==="reduced"||(motion!=="full"&&osReduced))return;var standalone=navigator.standalone===true||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||matchMedia("(display-mode: minimal-ui)").matches;if(standalone)return;if(localStorage.getItem(KEY)==="1")return;document.documentElement.dataset.fcIntro="on";var cancelled=false;var armed=false;window.addEventListener("pagehide",function(){cancelled=true;},true);var arm=function(){if(armed||cancelled)return;armed=true;if(localStorage.getItem(KEY)==="1")return;var token="pending:"+Date.now()+":"+Math.random().toString(36).slice(2);try{localStorage.setItem(KEY,token);}catch(e){return;}var el=document.createElement("div");el.className="fc-intro-splash";el.setAttribute("aria-hidden","true");el.innerHTML='<div class="fc-intro-splash-vignette"></div><div class="fc-intro-logo fc-intro-logo-reveal"><img src="/brand/fitconnect-logo.png" alt="" width="128" height="128" class="fc-logo-mark"/></div>';document.documentElement.appendChild(el);setTimeout(function(){setTimeout(function(){if(cancelled)return;try{if(localStorage.getItem(KEY)!==token)return;localStorage.setItem(KEY,"1");}catch(e){return;}if(el.parentNode)el.parentNode.removeChild(el);delete document.documentElement.dataset.fcIntro;},0);},${INTRO_MS});};if(document.readyState==="complete")arm();else window.addEventListener("load",arm);}catch(e){}})();`;
}
