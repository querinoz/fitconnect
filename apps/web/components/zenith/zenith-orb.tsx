"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ZN_MOTION, useZenithReducedMotion } from "./motion";

export type ZenithOrbState = "idle" | "listening" | "thinking" | "speaking";

/**
 * Persona orb built in code (owner decision 21: no Rive). Layers: glow halo, rotating
 * volt/telemetry/iris ring, breathing iris core, specular highlight. Canva 02 timings:
 * idle pulse 2.4 s scale 1.00-1.06, thinking orbit 1.8 s, speaking scale up to 1.12.
 * Reduced motion: all layers static.
 */
export function ZenithOrb({
  size = 64,
  state = "idle",
  className
}: {
  size?: number;
  state?: ZenithOrbState;
  className?: string;
}) {
  const reduced = useZenithReducedMotion();
  const idleS = ZN_MOTION.orbIdleMs / 1000;
  const coreScale = state === "speaking" ? ZN_MOTION.orbSpeakingScale : ZN_MOTION.orbIdleScale;
  const coreDuration = state === "speaking" ? 0.8 : state === "listening" ? 1.2 : idleS;
  const ringDuration = state === "thinking" ? ZN_MOTION.orbThinkingMs / 1000 : idleS * 4;
  return (
    <span
      className={cn("zn-orb", className)}
      data-state={state}
      data-testid="zenith-orb"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <motion.span
        className="zn-orb__glow"
        animate={
          reduced ? undefined : { opacity: [ZN_MOTION.orbGlowIdleAlpha, 1, ZN_MOTION.orbGlowIdleAlpha] }
        }
        transition={reduced ? undefined : { duration: idleS, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.span
        className="zn-orb__ring"
        animate={reduced ? undefined : { rotate: 360 }}
        transition={reduced ? undefined : { duration: ringDuration, repeat: Infinity, ease: "linear" }}
      />
      <motion.span
        className="zn-orb__core"
        animate={reduced ? undefined : { scale: [1, coreScale, 1] }}
        transition={reduced ? undefined : { duration: coreDuration, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className="zn-orb__spec" />
    </span>
  );
}
