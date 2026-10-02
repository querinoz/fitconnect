"use no memo";

import type { LandingSceneId } from "@/lib/landing/copy-types";
import { cn } from "@/lib/utils";

/**
 * Sport telemetry art — the landing's original visual universe (design/landing/DIRECTION.md §3).
 * Each scene is the geometry of the sport (track, pitch, court, pool, ring, bar path) drawn as
 * light, plus the athlete's motion trace. Pure SVG: no network, no raster, ~3 KB per scene.
 * Licensed footage can be layered underneath via the scene stage (lib/landing/scene-journey.ts).
 *
 * Hook-free on purpose ("use no memo", explicit `uid`): it is serialized to static markup
 * (lib/landing/static-markup.ts) for the stage, and to a standalone SVG file for everything else
 * (app/zenith/scene/[file]/route.ts) — never hydrated.
 */

export type SceneArtId = LandingSceneId | "summit";

/** Standalone SVG of a scene (app/zenith/scene/[file]/route.ts): static, cached, never in the DOM tree. */
export const sceneArtSrc = (id: SceneArtId) => `/zenith/scene/${id}.svg`;

export const SCENE_ART_IDS: SceneArtId[] = ["run", "ride", "mtb", "football", "court", "tennis", "swim", "row", "fight", "bjj", "lift", "summit"];

/** Accent colour of each sport scene (also the colour of its telemetry thread on the stage). */
export const SCENE_ACCENT: Record<SceneArtId, string> = {
  run: "var(--eos-voltline)",
  ride: "var(--eos-connect)",
  football: "var(--eos-voltline)",
  court: "var(--eos-recovery)",
  tennis: "var(--eos-telemetry)",
  swim: "var(--eos-telemetry)",
  row: "var(--eos-connect)",
  fight: "var(--eos-iris-soft)",
  lift: "var(--eos-voltline)",
  mtb: "var(--eos-recovery)",
  bjj: "var(--eos-iris-soft)",
  summit: "var(--eos-voltline)"
};

/** Where the key light sits in each scene (viewBox units). */
const LIGHT: Record<SceneArtId, [number, number]> = {
  run: [1180, 330],
  ride: [1300, 210],
  football: [1000, 300],
  court: [1100, 330],
  tennis: [1300, 220],
  swim: [1380, 380],
  row: [1150, 430],
  fight: [1180, 400],
  lift: [1180, 470],
  mtb: [1150, 260],
  bjj: [1100, 430],
  summit: [1180, 240]
};

const LINE = "rgba(228,225,238,0.16)";
const LINE_FAINT = "rgba(228,225,238,0.08)";

function Geometry({ id }: { id: SceneArtId }) {
  switch (id) {
    case "run": {
      const bottoms = [-320, -80, 160, 400, 640, 880, 1120];
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M0 330 H1600" stroke={LINE_FAINT} />
          {bottoms.map((x, i) => (
            <path key={x} d={`M${x} 900 Q${x * 0.35 + 760} 520 ${1120 + i * 20} 334`} />
          ))}
          {[0.18, 0.36, 0.54, 0.72].map((t) => (
            <path key={t} d={`M${-80 + t * 1180} ${900 - t * 560} l26 -6`} stroke={LINE} strokeWidth={2} />
          ))}
        </g>
      );
    }
    case "ride":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.2}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <path
              key={i}
              d={`M-40 ${720 - i * 58} C 300 ${660 - i * 70}, 520 ${800 - i * 60}, 860 ${640 - i * 64} S 1380 ${520 - i * 52}, 1660 ${600 - i * 66}`}
              stroke={i % 3 === 0 ? LINE : LINE_FAINT}
            />
          ))}
          <path d="M860 870 L1560 870" stroke={LINE_FAINT} />
          <path
            d="M860 870 L940 842 L1020 850 L1100 812 L1180 790 L1260 748 L1340 730 L1420 690 L1500 676 L1560 650"
            stroke={LINE}
          />
        </g>
      );
    case "football":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M520 360 H1480 L2160 900 H-160 Z" />
          <path d="M1000 360 V900" />
          <ellipse cx={1000} cy={560} rx={236} ry={72} />
          <path d="M760 360 L736 424 H1264 L1240 360" />
          <path d="M880 360 L872 388 H1128 L1120 360" stroke={LINE_FAINT} />
          <path d="M520 360 L180 0 M1480 360 L1820 0" stroke={LINE_FAINT} />
        </g>
      );
    case "court":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M640 300 H1560 L1760 900 H440 Z" />
          <path d="M680 300 A 420 280 0 0 0 1520 300" />
          <path d="M990 300 L1000 560 H1200 L1210 300" />
          <ellipse cx={1100} cy={560} rx={112} ry={38} />
          <path d="M1040 318 H1160" strokeWidth={3} />
          <ellipse cx={1100} cy={346} rx={26} ry={8} className="zl-stroke-accent" />
        </g>
      );
    case "tennis":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M860 320 H1340 L1900 900 H300 Z" />
          <path d="M920 320 L520 900 M1280 320 L1680 900" stroke={LINE_FAINT} />
          <path d="M780 470 H1480" strokeWidth={2.5} />
          <path d="M780 470 V432 M1480 470 V432" />
          <path d="M890 392 H1310 M1100 392 V600 M660 600 H1540" stroke={LINE_FAINT} />
          <ellipse cx={1010} cy={434} rx={18} ry={5} className="zl-stroke-accent" />
        </g>
      );
    case "swim":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.2}>
          <path d="M0 380 H1600" stroke={LINE} />
          {[520, 640, 780, 940].map((y) => (
            <path key={y} d={`M-60 ${y} L1400 ${380 + (y - 380) * 0.16}`} strokeDasharray="2 14" strokeWidth={3} strokeLinecap="round" />
          ))}
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M0 ${350 - i * 18} Q 200 ${336 - i * 18} 400 ${350 - i * 18} T 800 ${350 - i * 18} T 1200 ${350 - i * 18} T 1600 ${350 - i * 18}`}
              stroke={LINE_FAINT}
            />
          ))}
          <ellipse cx={1220} cy={620} rx={180} ry={26} stroke={LINE_FAINT} />
          <ellipse cx={980} cy={720} rx={240} ry={34} stroke={LINE_FAINT} />
        </g>
      );
    case "row":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.2}>
          <path d="M0 430 H1600" stroke={LINE} />
          {[452, 480, 516, 562, 620, 692, 780, 884].map((y, i) => (
            <path key={y} d={`M${-40 + i * 10} ${y} H${1640 - i * 10}`} stroke={i % 2 ? LINE_FAINT : LINE} />
          ))}
          <path d="M1150 460 L180 900 M1150 460 L720 900" stroke={LINE} />
          <path d="M1060 452 H1250" strokeWidth={3} className="zl-stroke-accent" />
        </g>
      );
    case "fight":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M620 340 V560 M1460 340 V560" strokeWidth={4} />
          {[380, 430, 480].map((y) => (
            <path key={y} d={`M620 ${y} H1460`} />
          ))}
          <path d="M620 560 H1460 L1760 900 H320 Z" stroke={LINE_FAINT} />
          <path d="M620 380 L300 700 M620 430 L330 760 M1460 380 L1780 700 M1460 430 L1750 760" stroke={LINE_FAINT} />
          {[36, 76, 124].map((r, i) => (
            <circle key={r} cx={1180} cy={410} r={r} className="zl-stroke-accent" strokeOpacity={0.5 - i * 0.14} />
          ))}
        </g>
      );
    case "lift":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          {[250, 210, 162, 64, 22].map((r, i) => (
            <circle key={r} cx={1180} cy={470} r={r} stroke={i === 0 ? LINE : LINE_FAINT} strokeWidth={i === 0 ? 2 : 1.5} />
          ))}
          <path d="M860 120 V900 M1500 120 V900" strokeWidth={3} />
          {[220, 300, 380, 460, 540, 620].map((y) => (
            <g key={y}>
              <circle cx={860} cy={y} r={3} fill={LINE} stroke="none" />
              <circle cx={1500} cy={y} r={3} fill={LINE} stroke="none" />
            </g>
          ))}
          <path d="M760 860 H1600" stroke={LINE_FAINT} />
        </g>
      );
    case "mtb":
      // topographic contours + a switchback trail
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.2}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M-40 ${300 + i * 84} C 300 ${220 + i * 92}, 700 ${430 + i * 70}, 1000 ${320 + i * 82} S 1500 ${250 + i * 94}, 1680 ${340 + i * 80}`}
              stroke={i % 2 ? LINE_FAINT : LINE}
            />
          ))}
          <path d="M1240 150 L1040 290 L1270 380 L1000 520 L1250 620 L1010 760 L1190 900" stroke={LINE} strokeDasharray="10 12" />
        </g>
      );
    case "bjj":
      // tatami in perspective + the competition area
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M520 380 H1560 L1860 900 H220 Z" />
          {[450, 540, 660, 800].map((y) => {
            const k = (y - 380) / 520;
            return <path key={y} d={`M${520 - k * 300} ${y} H${1560 + k * 300}`} stroke={LINE_FAINT} />;
          })}
          {[780, 1040, 1300].map((x) => (
            <path key={x} d={`M${x} 380 L${x + (x - 1040) * 0.58} 900`} stroke={LINE_FAINT} />
          ))}
          <ellipse cx={1090} cy={610} rx={400} ry={118} className="zl-stroke-accent" strokeOpacity={0.45} />
        </g>
      );
    case "summit":
      return (
        <g fill="none" stroke={LINE} strokeWidth={1.5}>
          <path d="M-40 720 L260 560 L420 640 L700 420 L860 500 L1180 250 L1400 440 L1520 380 L1680 520" />
          <path d="M-40 800 L200 700 L520 760 L760 610 L1000 700 L1300 560 L1680 680" stroke={LINE_FAINT} />
          <path d="M-40 880 L360 800 L640 850 L980 780 L1360 840 L1680 790" stroke={LINE_FAINT} />
          <path d="M1180 250 V196 L1216 206 L1180 216" className="zl-stroke-accent" strokeWidth={2} />
        </g>
      );
  }
}

/** The athlete's motion — drawn with `pathLength=1` so CSS/GSAP can animate the draw. */
const TRACE: Record<SceneArtId, { d: string; head: [number, number] }> = {
  run: { d: "M520 900 Q 780 560 1152 338", head: [1152, 338] },
  ride: {
    d: "M820 880 L1040 770 L900 700 L1120 600 L980 530 L1220 430 L1100 368 L1300 270",
    head: [1300, 270]
  },
  football: { d: "M700 830 Q 880 250 1180 404", head: [1180, 404] },
  court: { d: "M600 830 Q 760 150 1100 346", head: [1100, 346] },
  tennis: { d: "M1500 830 Q 1330 120 1010 434", head: [1010, 434] },
  swim: {
    d: "M0 760 C 120 760 140 640 240 640 S 360 760 480 760 S 600 640 720 640 S 840 760 960 760 S 1080 640 1200 640 S 1320 760 1440 760",
    head: [1440, 760]
  },
  row: {
    d: "M0 820 L120 820 L150 700 L200 820 L380 820 L410 700 L460 820 L640 820 L670 700 L720 820 L900 820 L930 700 L980 820 L1160 820",
    head: [1160, 820]
  },
  fight: { d: "M820 560 C 940 520 1040 470 1180 410", head: [1180, 410] },
  lift: { d: "M1160 840 C 1210 720 1140 600 1190 480 S 1170 300 1186 190", head: [1186, 190] },
  mtb: { d: "M1250 170 L1130 262 L1236 330 L1060 436 L1210 520 L1030 640 L1170 740 L990 850", head: [990, 850] },
  bjj: { d: "M820 660 C 880 520 1110 500 1190 566 S 1230 712 1100 706 S 972 620 1060 580 S 1170 604 1136 636", head: [1136, 636] },
  summit: {
    d: "M300 880 L520 780 L440 720 L700 640 L640 560 L900 480 L860 400 L1080 330 L1180 250",
    head: [1180, 250]
  }
};

type SceneArtProps = {
  id: SceneArtId;
  /** Unique per instance in a document (gradient ids). */
  uid: string;
  className?: string;
  /** Draw the trace from 0 when the scene activates (CSS-driven). */
  animated?: boolean;
};

export function SceneArt({ id, uid, className, animated = false }: SceneArtProps) {
  const [lx, ly] = LIGHT[id];
  const trace = TRACE[id];
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMaxYMid slice"
      className={cn("zl-scene-art", animated && "zl-scene-art--animated", className)}
      style={{ ["--zl-scene-accent" as string]: SCENE_ACCENT[id] }}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${uid}-key`} cx={lx} cy={ly} r={900} gradientUnits="userSpaceOnUse">
          <stop offset="0" className="zl-stop-accent" stopOpacity={0.2} />
          <stop offset="0.28" className="zl-stop-telemetry" stopOpacity={0.06} />
          <stop offset="1" className="zl-stop-floor" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${uid}-vig`} cx="50%" cy="45%" r="75%">
          <stop offset="0.55" className="zl-stop-floor" stopOpacity={0} />
          <stop offset="1" className="zl-stop-floor" stopOpacity={0.92} />
        </radialGradient>
        <linearGradient id={`${uid}-trace`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" className="zl-stop-accent" stopOpacity={0} />
          <stop offset="0.55" className="zl-stop-accent" stopOpacity={0.55} />
          <stop offset="1" className="zl-stop-accent" stopOpacity={1} />
        </linearGradient>
      </defs>
      <rect className="zl-fill-floor" width="1600" height="900" />
      <rect width="1600" height="900" fill={`url(#${uid}-key)`} />
      <Geometry id={id} />
      <path
        className="zl-trace"
        d={trace.d}
        pathLength={1}
        fill="none"
        stroke={`url(#${uid}-trace)`}
        strokeWidth={3.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle className="zl-trace-head" cx={trace.head[0]} cy={trace.head[1]} r={7} />
      <circle className="zl-trace-halo" cx={trace.head[0]} cy={trace.head[1]} r={22} />
      <rect width="1600" height="900" fill={`url(#${uid}-vig)`} />
    </svg>
  );
}
