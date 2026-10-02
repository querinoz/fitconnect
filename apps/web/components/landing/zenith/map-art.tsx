"use no memo";

import { cn } from "@/lib/utils";

/**
 * Conceptual Sports Intelligence Map (not map tiles, not real spots).
 * Streets, river and parks are drawn as vectors; markers show the three spot kinds:
 * Standard (open point), Master (certified diamond) and Secret (a fuzzy area — never a point,
 * mirroring the product rule that exact Secret coordinates are never shown to others).
 */

export type MapFilter = "all" | "master" | "secret" | "beginner";

type Marker = { id: string; x: number; y: number; kind: "standard" | "master" | "secret"; beginner?: boolean };

const MARKERS: Marker[] = [
  { id: "a", x: 610, y: 520, kind: "standard", beginner: true },
  { id: "b", x: 360, y: 300, kind: "standard" },
  { id: "c", x: 780, y: 250, kind: "standard", beginner: true },
  { id: "d", x: 250, y: 700, kind: "standard" },
  { id: "m", x: 690, y: 480, kind: "master" },
  { id: "s", x: 820, y: 700, kind: "secret" }
];

const YOU: [number, number] = [520, 760];

export function MapArt({
  uid,
  className,
  filter = "all",
  showRoute = true,
  compact = false
}: {
  /** Unique per instance in a document (gradient ids). Hook-free: serialized to static markup. */
  uid: string;
  className?: string;
  filter?: MapFilter;
  showRoute?: boolean;
  compact?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="xMidYMid slice"
      className={cn("zl-map-art block h-full w-full", className)}
      aria-hidden="true"
      focusable="false"
      data-zl-map-filter={filter === "all" ? undefined : filter}
    >
      <defs>
        <radialGradient id={`${uid}-glow`} cx="52%" cy="70%" r="60%">
          <stop offset="0" className="zl-m-stop-telemetry" stopOpacity="0.12" />
          <stop offset="1" className="zl-m-stop-floor" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-secret`}>
          <stop offset="0" className="zl-m-stop-iris" stopOpacity="0.55" />
          <stop offset="1" className="zl-m-stop-iris" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect className="zl-m-base" width="1000" height="1000" />
      <rect width="1000" height="1000" fill={`url(#${uid}-glow)`} />
      {/* parks */}
      <path d="M90 120 L300 90 L330 250 L140 290 Z" className="zl-m-park" />
      <path d="M640 380 L880 350 L930 520 L700 560 Z" className="zl-m-park" />
      {/* river */}
      <path d="M-20 600 C 180 540 300 640 480 600 S 760 480 1020 560 L1020 640 C 760 560 620 690 470 690 S 170 640 -20 690 Z" className="zl-m-river" />
      {/* streets */}
      <g className="zl-m-street" strokeWidth={compact ? 3 : 2} fill="none">
        {[80, 180, 280, 380, 480, 580, 680, 780, 880].map((x) => (
          <path key={`v${x}`} d={`M${x} -20 L${x + 60} 1020`} />
        ))}
        {[110, 230, 350, 470, 790, 910].map((y) => (
          <path key={`h${y}`} d={`M-20 ${y} L1020 ${y - 40}`} />
        ))}
      </g>
      <g className="zl-m-major" strokeWidth={compact ? 6 : 4} fill="none" strokeLinecap="round">
        <path d="M-20 820 C 260 760 520 830 1020 700" />
        <path d="M420 -20 C 440 300 380 520 470 1020" />
      </g>
      {/* route */}
      {showRoute ? (
        <path
          className="zl-map__route zl-m-route"
          d={`M${YOU[0]} ${YOU[1]} C 540 700 560 640 580 600 S 600 540 610 520`}
          pathLength={1}
          fill="none"
          strokeWidth={compact ? 9 : 6}
          strokeLinecap="round"
        />
      ) : null}
      {/* markers */}
      {MARKERS.map((m, i) => {
        // Dimming is CSS: `[data-zl-map-filter]` on an ancestor (the map chapter's filter island) or on this svg.
        const marker = { className: "zl-map__marker", "data-kind": m.kind, "data-beginner": m.beginner ? "" : undefined, style: { ["--zl-i" as string]: i } };
        if (m.kind === "secret") {
          return (
            <g key={m.id} {...marker}>
              <circle className="zl-secret-pulse" cx={m.x} cy={m.y} r={compact ? 110 : 90} fill={`url(#${uid}-secret)`} />
              <circle cx={m.x} cy={m.y} r={compact ? 110 : 90} className="zl-m-secret-edge" fill="none" strokeDasharray="6 8" strokeWidth={2} />
              <path
                d={`M${m.x - 9} ${m.y - 2} h18 v14 h-18 Z M${m.x - 6} ${m.y - 2} v-5 a6 6 0 0 1 12 0 v5`}
                className="zl-m-lock"
                fill="none"
                strokeWidth={compact ? 3.5 : 2.5}
                transform={compact ? `translate(${m.x} ${m.y}) scale(1.6) translate(${-m.x} ${-m.y})` : undefined}
              />
            </g>
          );
        }
        if (m.kind === "master") {
          const r = compact ? 30 : 22;
          return (
            <g key={m.id} {...marker}>
              <path d={`M${m.x} ${m.y - r} L${m.x + r} ${m.y} L${m.x} ${m.y + r} L${m.x - r} ${m.y} Z`} className="zl-m-master" strokeWidth={compact ? 5 : 3} />
              <path d={`M${m.x - r * 0.35} ${m.y} l${r * 0.25} ${r * 0.25} l${r * 0.45} ${-r * 0.5}`} className="zl-m-master-check" fill="none" strokeWidth={compact ? 5 : 3} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        }
        const r = compact ? 16 : 11;
        return (
          <g key={m.id} {...marker}>
            <circle className="zl-m-halo" cx={m.x} cy={m.y} r={r * 2.2} />
            <circle className="zl-m-dot" cx={m.x} cy={m.y} r={r} strokeWidth={compact ? 5 : 3} />
          </g>
        );
      })}
      {/* you */}
      <circle className="zl-m-you-halo" cx={YOU[0]} cy={YOU[1]} r={compact ? 44 : 32} />
      <circle className="zl-m-you" cx={YOU[0]} cy={YOU[1]} r={compact ? 15 : 10} strokeWidth={compact ? 5 : 3} />
    </svg>
  );
}
