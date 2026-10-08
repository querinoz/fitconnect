import type { TodayWorkout } from "./api";
import { type Lang, type MessageKey, t } from "./i18n";

export const RING_CIRCUMFERENCE = 2 * Math.PI * 27;

/** Stroke offset for the readiness ring. Missing score = empty ring (never a fake value). */
export function ringOffset(score: number | null): number {
  if (score == null || !Number.isFinite(score)) return RING_CIRCUMFERENCE;
  const clamped = Math.max(0, Math.min(100, score));
  return RING_CIRCUMFERENCE * (1 - clamped / 100);
}

export function workoutView(lang: Lang, w: TodayWorkout) {
  const title = !w.identityComplete ? t(lang, "todayIncomplete") : w.title ?? t(lang, "todayEmpty");
  return {
    title,
    duration: w.durationMin != null ? `${w.durationMin} ${t(lang, "minutes")}` : t(lang, "noData"),
    load: `${t(lang, "load")}: ${t(lang, `load${w.load}` as MessageKey)}`,
    ring: w.readinessScore != null ? String(Math.round(w.readinessScore)) : t(lang, "noData"),
    ringOffset: ringOffset(w.readinessScore)
  };
}

export function unreadLabel(lang: Lang, count: number): string {
  return count > 0 ? `${count} ${t(lang, "unread")}` : t(lang, "noUnread");
}
