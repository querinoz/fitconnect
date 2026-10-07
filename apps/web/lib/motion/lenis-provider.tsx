"use client";

import { useEffect, type ReactNode } from "react";
import { isLandingPath } from "@/lib/landing/landing-path";
import { shouldReduceMotion } from "@/lib/motion/should-reduce-motion";
import { shouldUseSmoothScroll } from "@/lib/motion/startup-gates";

interface LenisProviderProps {
  children: ReactNode;
}

function afterHeroPaint(load: () => void): () => void {
  let started = false;
  const loadOnce = () => {
    if (started) return;
    started = true;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointerdown", loadOnce);
    load();
  };
  const onScroll = () => {
    if (window.scrollY >= 8) loadOnce();
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointerdown", loadOnce, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointerdown", loadOnce);
  };
}

/**
 * Smooth scroll via Lenis synced with GSAP ScrollTrigger; disabled when reduced motion and on
 * touch-first devices. On the landing Lenis runs alone (its own RAF) — GSAP is never downloaded there.
 */
export function LenisProvider({ children }: LenisProviderProps) {
  useEffect(() => {
    if (shouldReduceMotion()) return;
    // App routes scroll natively. Lenis stays on marketing pages only.
    if (!shouldUseSmoothScroll(window.location.pathname)) return;
    // Phones and tablets scroll natively (Lenis does not smooth touch by default): download nothing.
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    // The landing has its own tiny motion engine and no ScrollTrigger: smooth wheel only, no GSAP.
    const landing = isLandingPath(window.location.pathname);

    const stopWait = afterHeroPaint(() => {
      if (landing) {
        void import("lenis").then(({ default: Lenis }) => {
          if (cancelled) return;
          const lenis = new Lenis({
            duration: 1.15,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            autoRaf: true
          });
          cleanup = () => lenis.destroy();
        });
        return;
      }
      void Promise.all([import("lenis"), import("@/lib/motion/gsap-register")]).then(
        ([{ default: Lenis }, { registerGsapPlugins, gsap, ScrollTrigger }]) => {
          if (cancelled) return;
          registerGsapPlugins();

          const lenis = new Lenis({
            duration: 1.15,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true
          });

          lenis.on("scroll", ScrollTrigger.update);

          const tick = (time: number) => {
            lenis.raf(time * 1000);
          };
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);

          cleanup = () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
          };
        }
      );
    });

    return () => {
      cancelled = true;
      stopWait();
      cleanup?.();
    };
  }, []);

  return <>{children}</>;
}
