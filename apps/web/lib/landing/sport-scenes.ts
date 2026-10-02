import { SPORT_REGISTRY, type SportId } from "@/lib/sport-intelligence/sport-registry";
import type { LandingSceneId } from "./copy-types";

/**
 * Sport scenes for the landing (design/landing/DIRECTION.md §3). Data only — the scene stage,
 * the journey index and `SportWorld` read this; adding a sport is one record.
 */
export type LandingScenePhoto = {
  /** `/zenith/landing/<id>-1920.avif` etc. — only set once real photography exists. */
  desktop: string;
  mobile: string;
  /** Tiny inline placeholder (data URI). */
  blur: string;
  alt: string;
};

export type LandingScene = {
  id: LandingSceneId;
  /** Must be a registered sport — the landing never shows a sport the product does not model. */
  sport: SportId;
  /** Metric labels from the sport's registry profile (labels only, never values). */
  telemetry: string[];
  /** Optional art-directed photography; the telemetry art renders when absent. */
  photo?: LandingScenePhoto;
  /** Focal point for photo crops (percent). */
  focal: { x: number; y: number };
};

const METRIC_LABEL: Record<string, string> = {
  duration_s: "TIME",
  distance_m: "DIST",
  pace: "PACE",
  hr_bpm: "HR",
  power_w: "POWER",
  cadence: "CADENCE",
  rounds: "ROUNDS",
  technique: "TECHNIQUE",
  rpe: "RPE",
  rir: "RIR",
  load_kg: "LOAD",
  reps: "REPS",
  sets: "SETS",
  velocity: "VELOCITY"
};

function metricsFor(sport: SportId): string[] {
  const p = SPORT_REGISTRY[sport];
  return [...p.primaryMetrics, ...p.secondaryMetrics]
    .map((m) => METRIC_LABEL[m] ?? m.replace(/_.*/, "").toUpperCase())
    .filter((v, i, a) => a.indexOf(v) === i)
    .slice(0, 3);
}

function scene(id: LandingSceneId, sport: SportId, focal = { x: 70, y: 50 }): LandingScene {
  return { id, sport, telemetry: metricsFor(sport), focal };
}

export function sceneById(id: LandingSceneId): LandingScene {
  const found = LANDING_SCENES.find((s) => s.id === id);
  if (!found) throw new Error(`Unknown landing scene: ${id}`);
  return found;
}

export const LANDING_SCENES: LandingScene[] = [
  scene("run", "RUNNING"),
  scene("ride", "CYCLING"),
  scene("mtb", "MOUNTAIN_BIKING"),
  scene("football", "FOOTBALL"),
  scene("court", "BASKETBALL"),
  scene("tennis", "TENNIS"),
  scene("swim", "SWIMMING"),
  scene("row", "ROWING"),
  scene("fight", "BOXING"),
  scene("bjj", "MARTIAL_ARTS"),
  scene("lift", "STRENGTH")
];

/** Every registered sport label — the chip rail shows the real registry, nothing more. */
export const REGISTERED_SPORTS: { id: SportId; label: string }[] = Object.values(SPORT_REGISTRY).map((p) => ({
  id: p.id,
  label: p.label
}));
