/** Monday-first week buckets for the TRAIN "Progress · This week" card. */
export type WeekActivity = {
  /** Sessions per day, Monday … Sunday. */
  days: number[];
  total: number;
  /** Index (0 = Monday) of "today" within the week. */
  todayIndex: number;
};

export function startOfIsoWeek(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - dow);
  return d;
}

/**
 * Count real completed sessions per weekday for the current week (local time).
 * Only timestamps that actually exist are counted — no padding, no estimates.
 */
export function weekActivity(completedAtMs: Array<number | null | undefined>, now: Date = new Date()): WeekActivity {
  const start = startOfIsoWeek(now).getTime();
  const end = start + 7 * 24 * 60 * 60 * 1000;
  const days = [0, 0, 0, 0, 0, 0, 0];
  for (const ts of completedAtMs) {
    if (typeof ts !== "number" || !Number.isFinite(ts) || ts < start || ts >= end) continue;
    const dow = (new Date(ts).getDay() + 6) % 7;
    days[dow] = (days[dow] ?? 0) + 1;
  }
  return { days, total: days.reduce((a, b) => a + b, 0), todayIndex: (now.getDay() + 6) % 7 };
}
