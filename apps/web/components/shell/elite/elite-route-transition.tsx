"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useStitchMobile } from "@/lib/hooks/use-media-query";
import { useEliteMotion } from "@/lib/motion/use-elite-motion";

const STITCH_EASE = [0.16, 1, 0.3, 1] as const;
const EXIT_EASE = [0.4, 0, 1, 1] as const;
/** Owner motion spec: route transition 280ms. popLayout must not wait on the previous screen. */
const ROUTE_MS = 0.28;

/**
 * Route swap — Stitch y/scale on mobile tabs; opacity fade on desktop.
 */
export function EliteRouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const stitchMobile = useStitchMobile();
  const { fadeIn } = useEliteMotion();

  if (reduced) {
    return (
      <div key={pathname} className="min-h-full fc-stitch-screen-enter">
        {children}
      </div>
    );
  }

  if (stitchMobile) {
    return (
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={pathname}
          className="min-h-full hide-scrollbar overflow-x-hidden"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.985 }}
          transition={{ duration: ROUTE_MS, ease: STITCH_EASE }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={pathname}
        className="min-h-full"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: reduced ? 0 : ROUTE_MS, ease: reduced ? EXIT_EASE : STITCH_EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
