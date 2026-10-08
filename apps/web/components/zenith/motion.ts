"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { MOTION_TIMING_TOKENS, MOTION_TOKENS } from "@fitconnect/design-tokens";
import { shouldReduceMotion } from "@/lib/motion/should-reduce-motion";

/** Zenith motion timings (packages/design-tokens MOTION_TIMING_TOKENS). */
export const ZN_MOTION = MOTION_TIMING_TOKENS;
/** Default settle curve: no overshoot on anything that carries a number. */
export const ZN_EASE = MOTION_TOKENS.ease.kinetic;

/**
 * True when motion must collapse to instant state changes: the OS setting
 * (prefers-reduced-motion) or the app's own setting (html[data-motion="reduced"]).
 */
export function useZenithReducedMotion(): boolean {
  const os = useReducedMotion();
  const [app, setApp] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setApp(root.dataset.motion === "reduced" || shouldReduceMotion());
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["data-motion"] });
    return () => observer.disconnect();
  }, []);
  return Boolean(os) || app;
}
