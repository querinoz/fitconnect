"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { shouldReduceMotion } from "@/lib/motion/should-reduce-motion";
import { useLandingMotion } from "./landing-motion";
import { startSceneEngine } from "./scene-engine";
import { startScreenLoader } from "./screen-loader";

/**
 * The one client wrapper around the server-rendered landing: it owns the root element so the
 * motion engine (reveals, scrubs, pointer) and the scene engine (one athlete, many sports) can
 * attach to markup that React never re-renders on the client.
 */
export function LandingRoot({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useLandingMotion(rootRef);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stopScenes = startSceneEngine(root, { motion: !shouldReduceMotion() });
    const stopScreens = startScreenLoader(root);
    return () => {
      stopScenes();
      stopScreens();
    };
  }, []);
  return (
    <div ref={rootRef} className="zl-root">
      {children}
    </div>
  );
}
