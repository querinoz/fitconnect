import type { HonestyState, TodayTrainingCard } from "@/lib/sport-intelligence/adaptation-engine";
import { getSport } from "@/lib/sport-intelligence/sport-registry";
import type { Lang } from "@/lib/i18n/types";
import { engineIntensityLabel, engineSportLabel, localizeEngineText } from "@/lib/i18n/engine-text";

/** Shape of GET /api/v1/training/today consumed by Feed / TRAIN surfaces. */
export type TodayTrainingResponse = {
  today: TodayTrainingCard;
  identityComplete?: boolean;
  missingIdentity?: string[];
};

export type TodayTrainingState =
  | { status: "LOADING" }
  | { status: "AVAILABLE"; data: TodayTrainingResponse }
  | { status: Exclude<HonestyState, "AVAILABLE" | "LOADING"> | "OFFLINE"; reason?: string };

export type NextActionView = {
  title: string;
  meta: string;
  insight: string | null;
  /** Relative block durations (0–1) for the mini profile chart — derived from the real session. */
  bars: number[];
};

/**
 * Map today's composed session to the Feed "Your next action" card.
 * Returns null when there is no real session — callers show the empty state instead of inventing one.
 */
export function nextActionFromToday(
  res: TodayTrainingResponse | null | undefined,
  lang: Lang = "en"
): NextActionView | null {
  const session = res?.today?.session;
  if (!session || !session.title) return null;

  let sportLabel: string = session.sportId;
  try {
    sportLabel = engineSportLabel(session.sportId, lang) ?? getSport(session.sportId).label;
  } catch {
    /* unknown sport id — keep the raw id */
  }

  const parts = [sportLabel];
  if (Number.isFinite(session.durationMin) && session.durationMin > 0) {
    parts.push(`${Math.round(session.durationMin)} min`);
  }
  const intensity = engineIntensityLabel(session.plannedIntensity, lang);
  if (intensity) parts.push(intensity);

  const durations = session.blocks
    .map((b) => (typeof b.durationMin === "number" && b.durationMin > 0 ? b.durationMin : 0))
    .filter((d) => d > 0);
  const max = durations.length ? Math.max(...durations) : 0;
  const bars = max > 0 ? durations.slice(0, 12).map((d) => Math.max(0.12, d / max)) : [];

  const why = session.explanation?.why?.trim();
  // The catalog plan title ("Tempo Intervals") reads better than the composed "tempo · intent" key.
  const title = session.explanation?.what?.trim() || session.title;
  return {
    title,
    meta: parts.join(" · "),
    insight: why ? localizeEngineText(why, lang) : null,
    bars
  };
}
