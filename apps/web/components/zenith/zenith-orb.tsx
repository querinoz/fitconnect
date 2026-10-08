"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ZN_MOTION, useZenithReducedMotion } from "./motion";

export type ZenithOrbState = "idle" | "listening" | "thinking" | "speaking";
/** Persona art inside the orb: flat vector illustrations (public/persona), not photos of real people. */
export type ZenithPersonaFace = "leo" | "maya";

/** Canva 02 orb timings as plain numbers (shared with Android ZenithOrbMotion). */
export const ZENITH_ORB_MOTION = {
  idleCycleMs: ZN_MOTION.orbIdleMs,
  idlePeak: ZN_MOTION.orbIdleScale,
  thinkingOrbitMs: ZN_MOTION.orbThinkingMs,
  speakingPeak: ZN_MOTION.orbSpeakingScale,
  idleGlowAlpha: ZN_MOTION.orbGlowIdleAlpha,
  thinkingParticles: 3,
  waveBars: 9
} as const;

export function orbGlowPeak(state: ZenithOrbState): number {
  return state === "speaking" ? ZENITH_ORB_MOTION.speakingPeak : ZENITH_ORB_MOTION.idlePeak;
}

export function orbRingColor(state: ZenithOrbState): string {
  return state === "listening" ? "var(--eos-telemetry)" : "var(--eos-iris)";
}

/** Maps the Persona store state (which also has tool / offline / sos) onto the four Canva 02 states. */
export function toZenithOrbState(state: string | undefined): ZenithOrbState {
  if (state === "listening" || state === "thinking" || state === "speaking") return state;
  if (state === "tool") return "thinking";
  return "idle";
}

/**
 * Canva 02 Persona orb: the Persona face inside a glowing Iris ring (code-built, no Rive).
 * Idle: pulse 2.4 s, scale 1.00-1.06, glow 60 %. Listening: Telemetry ring with a live waveform.
 * Thinking: three particles orbit in 1.8 s. Speaking: glow expands 1.00-1.12 at 100 %.
 * Reduced motion: static orb; the state stays readable from the ring colour and the overlays.
 */
export function ZenithOrb({
  size = 56,
  state = "idle",
  face = "leo",
  className
}: {
  size?: number;
  state?: ZenithOrbState;
  face?: ZenithPersonaFace;
  className?: string;
}) {
  const reduced = useZenithReducedMotion();
  const peak = orbGlowPeak(state);
  const cycle = state === "speaking" ? 1.2 : ZENITH_ORB_MOTION.idleCycleMs / 1000;
  const glowAlpha = state === "speaking" ? 1 : ZENITH_ORB_MOTION.idleGlowAlpha;
  const ring = orbRingColor(state);
  const loop = { duration: cycle, repeat: Infinity, ease: "easeInOut" as const };
  return (
    <span
      className={cn("zn-orb", className)}
      data-state={state}
      data-face={face}
      data-testid="zenith-orb"
      style={{ width: size, height: size, ["--zn-orb-ring" as string]: ring }}
      aria-hidden
    >
      <motion.span
        className="zn-orb__glow"
        style={{ opacity: glowAlpha }}
        animate={reduced ? undefined : { scale: [1, peak, 1] }}
        transition={reduced ? undefined : loop}
      />
      <span className="zn-orb__ring" />
      <motion.span
        className="zn-orb__face"
        animate={reduced ? undefined : { scale: [1, 1 + (peak - 1) * 0.5, 1] }}
        transition={reduced ? undefined : loop}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, no optimisation needed */}
        <img src={`/persona/${face}.svg`} alt="" width={size} height={size} draggable={false} data-testid="zenith-orb-face" />
      </motion.span>
      {state === "thinking" ? (
        <motion.span
          className="zn-orb__orbit"
          data-testid="zenith-orb-orbit"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={reduced ? undefined : { duration: ZENITH_ORB_MOTION.thinkingOrbitMs / 1000, repeat: Infinity, ease: "linear" }}
        >
          {Array.from({ length: ZENITH_ORB_MOTION.thinkingParticles }, (_, i) => (
            <span key={i} className="zn-orb__particle" style={{ transform: `rotate(${i * 120}deg)` }} />
          ))}
        </motion.span>
      ) : null}
      {state === "listening" ? (
        <span className="zn-orb__wave" data-testid="zenith-orb-wave">
          {Array.from({ length: ZENITH_ORB_MOTION.waveBars }, (_, i) => (
            <span key={i} style={{ animationDelay: `${-i * 0.1}s` }} />
          ))}
        </span>
      ) : null}
    </span>
  );
}
