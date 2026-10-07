import { CANONICAL_SPORTS } from "@fitconnect/types";
import { listSports } from "@/lib/sport-intelligence/sport-registry";
import { STRAVA_SPORT_TYPES } from "@/lib/sports/strava-sports";

/**
 * Sports a spot may use.
 * Map sports come from SPORT_REGISTRY (the selector the map already renders).
 * Canonical activity keys that are not the same concept as a registry id are added
 * from CANONICAL_SPORTS. Kitesurf, windsurf, and skateboard exist on STRAVA_SPORT_TYPES
 * and the Android catalog; they are not invented here.
 * Bodyboard is not in any of those lists and is not offered.
 */
const CANONICAL_EXTRAS: ReadonlyArray<{ id: string; label: string }> = [
  { id: "SURF", label: "Surf" },
  { id: "SWIM_OPEN", label: "Open-water swimming" },
  { id: "SWIM_POOL", label: "Pool swimming" },
  { id: "YOGA", label: "Yoga" },
  { id: "PILATES", label: "Pilates" },
  { id: "GOLF", label: "Golf" },
  { id: "SAIL", label: "Sail" },
  { id: "PADDLE", label: "Paddle" },
  { id: "WALK", label: "Walk" },
  { id: "MOBILITY", label: "Mobility" },
  { id: "SNOWBOARD", label: "Snowboard" },
  { id: "RACQUET", label: "Racquet" },
  { id: "TEAM", label: "Team" },
  { id: "GRAVEL", label: "Gravel" }
];

const STRAVA_EXTRAS: ReadonlyArray<{ id: string; strava: (typeof STRAVA_SPORT_TYPES)[number]; label: string }> = [
  { id: "KITESURF", strava: "Kitesurf", label: "Kitesurf" },
  { id: "WINDSURF", strava: "Windsurf", label: "Windsurf" },
  { id: "SKATEBOARD", strava: "Skateboard", label: "Skateboard" }
];

export type SpotSportOption = { id: string; label: string };

function buildOptions(): SpotSportOption[] {
  const seen = new Set<string>();
  const out: SpotSportOption[] = [];
  const push = (id: string, label: string) => {
    const key = id.toUpperCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ id: key, label });
  };
  for (const sport of listSports()) push(sport.id, sport.label);
  for (const extra of CANONICAL_EXTRAS) {
    if (!(CANONICAL_SPORTS as readonly string[]).includes(extra.id)) {
      throw new Error(`spot sport ${extra.id} is not in CANONICAL_SPORTS`);
    }
    push(extra.id, extra.label);
  }
  for (const extra of STRAVA_EXTRAS) {
    if (!(STRAVA_SPORT_TYPES as readonly string[]).includes(extra.strava)) {
      throw new Error(`spot sport ${extra.strava} is not in STRAVA_SPORT_TYPES`);
    }
    push(extra.id, extra.label);
  }
  return out;
}

export const SPOT_SPORT_OPTIONS: readonly SpotSportOption[] = buildOptions();

const SPOT_SPORT_IDS = new Set(SPOT_SPORT_OPTIONS.map((s) => s.id));

export function isSpotSport(raw: string | null | undefined): boolean {
  if (!raw) return false;
  return SPOT_SPORT_IDS.has(raw.trim().toUpperCase());
}

/** Map chips use registry ids. Canonical aliases still match those chips. */
const FILTER_ALIASES: Record<string, readonly string[]> = {
  RUNNING: ["RUNNING", "RUN"],
  TRAIL_RUNNING: ["TRAIL_RUNNING", "TRAIL_RUN"],
  CYCLING: ["CYCLING", "RIDE", "GRAVEL"],
  MOUNTAIN_BIKING: ["MOUNTAIN_BIKING", "MOUNTAIN_BIKE"],
  SWIMMING: ["SWIMMING", "SWIM_POOL", "SWIM_OPEN"],
  HIKING: ["HIKING", "HIKE"],
  ROWING: ["ROWING", "ROW"],
  SKIING: ["SKIING", "SKI"]
};

export function sportFilterKeys(sport: string): string[] {
  const key = sport.trim().toUpperCase();
  return [...(FILTER_ALIASES[key] ?? [key])];
}
