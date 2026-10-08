"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ZN_EASE, ZN_MOTION, useZenithReducedMotion } from "./motion";

export type RingTone =
  | "readiness"
  | "recovery"
  | "sleep"
  | "load"
  | "calories"
  | "volt"
  | "iris"
  | "telemetry";

/** Canva 01 ring hues (RING_TOKENS). Owner override of ADR-011 for rings only, 2026-10-08. */
export const RING_TONE_VAR: Record<RingTone, string> = {
  readiness: "var(--eos-ring-readiness)",
  recovery: "var(--eos-ring-recovery)",
  sleep: "var(--eos-ring-sleep)",
  load: "var(--eos-ring-load)",
  calories: "var(--eos-voltline)",
  volt: "var(--eos-voltline)",
  iris: "var(--eos-iris)",
  telemetry: "var(--eos-telemetry)"
};

/** Canva rings sweep 300 degrees with the gap at the bottom. */
export const RING_SWEEP_DEG = 300;

export function ringDash(size: number, stroke: number, value: number | null) {
  const r = (size - stroke) / 2 - 1;
  const circumference = 2 * Math.PI * r;
  const arc = (circumference * RING_SWEEP_DEG) / 360;
  const pct = value === null || Number.isNaN(value) ? 0 : Math.min(Math.max(value, 0), 1);
  return { r, circumference, arc, pct, offset: arc * (1 - pct) };
}

/**
 * Neon metric ring. Colour is never the only signal: the value is always printed inside and the
 * label under it. value = null draws the track only (the caller passes "Sem dados" as display).
 */
export function GlowRing({
  value,
  display,
  label,
  caption,
  tone,
  size = 64,
  stroke = 6,
  icon,
  className
}: {
  value: number | null;
  display: string;
  label: string;
  caption?: string;
  tone: RingTone;
  size?: number;
  stroke?: number;
  icon?: ReactNode;
  className?: string;
}) {
  const reduced = useZenithReducedMotion();
  const { r, circumference, arc, pct, offset } = ringDash(size, stroke, value);
  const color = RING_TONE_VAR[tone];
  const rotation = 90 + (360 - RING_SWEEP_DEG) / 2;
  const c = size / 2;
  return (
    <figure
      className={cn("zn-ring flex min-w-0 flex-col items-center gap-1.5", className)}
      data-tone={tone}
      aria-label={`${label}: ${display}`}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: `rotate(${rotation}deg)`, overflow: "visible" }}
          aria-hidden
        >
          <circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke="var(--eos-instrument-track)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${arc} ${circumference}`}
          />
          {pct > 0 ? (
            <motion.circle
              cx={c}
              cy={c}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${arc} ${circumference}`}
              initial={reduced ? false : { strokeDashoffset: arc }}
              animate={{ strokeDashoffset: offset }}
              transition={
                reduced ? { duration: 0 } : { duration: ZN_MOTION.ringFillMs / 1000, ease: ZN_EASE }
              }
              style={{ filter: `drop-shadow(0 0 5px ${color})` }}
              data-testid="zn-ring-progress"
            />
          ) : null}
        </svg>
        <span className="absolute inset-0 grid place-items-center text-[15px] font-semibold tabular-nums text-eos-on-surface">
          {display}
        </span>
        {icon ? (
          <span className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{ color }} aria-hidden>
            {icon}
          </span>
        ) : null}
      </div>
      <figcaption className="text-center leading-tight">
        <span className="block text-[11px] font-medium text-eos-on-surface-muted">{label}</span>
        {caption ? (
          <span className="block text-[10px]" style={{ color: "var(--eos-on-surface-subtle)" }}>
            {caption}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
