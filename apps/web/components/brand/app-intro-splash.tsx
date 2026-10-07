"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "./brand-logo";
import { cn } from "@/lib/utils";
import { INTRO_MS, INTRO_STORAGE_KEY, markIntroSeen, shouldPlayIntroSplash } from "@/lib/motion/startup-gates";

/** Cinematic app open intro. First browser visit only; PWA and returning browsers skip it. */
export function AppIntroSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!shouldPlayIntroSplash(window.location.pathname)) return;
    let cancelled = false;
    const arm = () => {
      if (!cancelled) setVisible(true);
    };
    // Start at load so the splash is still on screen when navigation's load
    // event resolves. Starting during HTML parse lets the 3.2s intro finish
    // before Playwright (or a slow load) begins looking for it.
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", arm);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    // A pending token lets a storage wipe cancel this document's completion
    // write. A timer still armed after the key was removed must not set "1"
    // and make the next load skip the intro. The clock starts after paint.
    const token = `pending:${Date.now()}:${Math.random().toString(36).slice(2)}`;
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, token);
    } catch {
      /* private mode */
    }
    let cancelled = false;
    const onHide = () => {
      cancelled = true;
    };
    window.addEventListener("pagehide", onHide, { capture: true });
    const timer = window.setTimeout(() => {
      // Yield once so a reload already queued on the event loop can unload
      // this document before we persist "1". An overdue timer otherwise runs
      // at the end of a long task, ahead of that reload, and the next load
      // skips the intro.
      window.setTimeout(() => {
        if (cancelled) return;
        try {
          if (window.localStorage.getItem(INTRO_STORAGE_KEY) !== token) return;
        } catch {
          return;
        }
        markIntroSeen();
        setVisible(false);
      }, 0);
    }, INTRO_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", onHide, { capture: true });
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fc-intro-splash" aria-hidden>
      <div className="fc-intro-splash-vignette" />
      <svg className="fc-intro-ekg" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden>
        <path
          className="fc-intro-ekg-path"
          d="M0 20 H80 L96 6 L112 34 L128 20 H400"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className={cn("fc-intro-logo", "fc-intro-logo-reveal")}>
        <BrandLogo size={128} priority className="fc-logo-mark" />
      </div>
      <div className="fc-intro-flash" aria-hidden />
    </div>
  );
}
