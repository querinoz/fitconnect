"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "./brand-logo";
import { cn } from "@/lib/utils";
import { INTRO_MS, markIntroSeen, shouldPlayIntroSplash } from "@/lib/motion/startup-gates";

/** Cinematic app open intro. First browser visit only; PWA and returning browsers skip it. */
export function AppIntroSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!shouldPlayIntroSplash(window.location.pathname)) return;
    setVisible(true);
    // Mark only after the intro finishes. Marking at the start makes React Strict
    // Mode's remounted effect treat this same visit as a returning browser.
    const timer = window.setTimeout(() => {
      markIntroSeen();
      setVisible(false);
    }, INTRO_MS);
    return () => window.clearTimeout(timer);
  }, []);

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
