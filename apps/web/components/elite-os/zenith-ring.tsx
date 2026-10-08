import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { MetricAvailability } from "./zenith-metric";

export type ZenithRingTone =
  | "voltline"
  | "telemetry"
  | "iris"
  | "connect"
  | "recovery"
  /* Canva 01 ring roles (RING_TOKENS, owner override of ADR-011 for rings, 2026-10-08). */
  | "ringReadiness"
  | "ringRecovery"
  | "ringSleep"
  | "ringLoad";

export type ZenithRingProps = {
  /** Caption under (or beside) the ring, e.g. "Readiness". */
  label: string;
  /** 0…1 fill. `null` = no data: the ring renders an empty track, never a guessed arc. */
  fraction: number | null;
  /** Centre value text, e.g. "78", "86%", "7h 23m". Ignored unless AVAILABLE. */
  display?: string | null;
  /** Small text under the value, e.g. "/100". */
  sub?: ReactNode;
  status?: MetricAvailability;
  tone?: ZenithRingTone;
  /** Diameter in px. Canva: 56 (at a glance), 88 (readiness card), 104 (nutrition). */
  size?: number;
  stroke?: number;
  /** Hide the caption (when the parent card already titles the ring). */
  hideLabel?: boolean;
  className?: string;
};

const TONE_VAR: Record<ZenithRingTone, string> = {
  voltline: "var(--eos-voltline)",
  telemetry: "var(--eos-telemetry)",
  iris: "var(--eos-iris)",
  connect: "var(--eos-connect)",
  recovery: "var(--eos-recovery)",
  ringReadiness: "var(--eos-ring-readiness)",
  ringRecovery: "var(--eos-ring-recovery)",
  ringSleep: "var(--eos-ring-sleep)",
  ringLoad: "var(--eos-ring-load)"
};

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}

/**
 * Canva metric ring (TRAIN readiness, ASCEND "at a glance", nutrition).
 * Honest by construction: with no value the arc stays empty and the status is shown instead.
 */
export function ZenithRing({
  label,
  fraction,
  display,
  sub,
  status = fraction == null || display == null || display === "" ? "MISSING" : "AVAILABLE",
  tone = "voltline",
  size = 56,
  stroke,
  hideLabel = false,
  className
}: ZenithRingProps) {
  const available = status === "AVAILABLE" && fraction != null && display != null && display !== "";
  const sw = stroke ?? Math.max(3, Math.round(size / 14));
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  const fill = available ? clamp01(fraction as number) : 0;
  const ariaLabel = available ? `${label}: ${display}` : `${label}: ${status.toLowerCase().replace("_", " ")}`;
  const long = (display?.length ?? 0) > 4;
  const valueSize =
    size >= 96
      ? long
        ? "text-xl"
        : "text-2xl"
      : size >= 80
        ? long
          ? "text-lg"
          : "text-[1.75rem]"
        : long
          ? "text-[11px]"
          : "text-base";

  return (
    <figure
      className={cn("flex flex-col items-center gap-1.5", className)}
      data-zenith-ring={status}
      role="img"
      aria-label={ariaLabel}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--zenith-glass-elevated)"
            strokeWidth={sw}
            strokeDasharray={available ? undefined : `${sw} ${sw * 1.6}`}
          />
          {available ? (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={TONE_VAR[tone]}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={c * (1 - fill)}
              className="zenith-ring-arc zn-ring-fill"
              style={
                {
                  "--zn-c": `${c}`,
                  filter: `drop-shadow(0 0 ${Math.max(3, Math.round(sw * 0.9))}px ${TONE_VAR[tone]})`
                } as CSSProperties
              }
            />
          ) : null}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-hidden>
          {available ? (
            <>
              <span className={cn("whitespace-nowrap font-display font-bold leading-none tabular-nums text-white", valueSize)}>
                {display}
              </span>
              {sub ? <span className="mt-0.5 text-[10px] leading-none text-white/45">{sub}</span> : null}
            </>
          ) : (
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40">
              {status === "NOT_CONNECTED" ? "N/C" : "—"}
            </span>
          )}
        </div>
      </div>
      {hideLabel ? null : (
        <figcaption className="text-[11px] leading-tight text-white/55">{label}</figcaption>
      )}
    </figure>
  );
}
