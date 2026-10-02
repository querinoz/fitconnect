/** Minimal shape of a confirmed diary entry (GET /api/v1/nutrition/log). */
export type IntakeLogEntry = {
  grams: number;
  food: { grams: number; kcal: number; proteinG: number; carbohydrateG: number; fatG: number } | null | undefined;
};

export type DailyIntake = {
  kcal: number;
  proteinG: number;
  carbohydrateG: number;
  fatG: number;
  entries: number;
};

/** Sum only what the athlete actually confirmed. Unknown foods are skipped, never estimated. */
export function dailyIntake(logs: IntakeLogEntry[] | null | undefined): DailyIntake {
  const out: DailyIntake = { kcal: 0, proteinG: 0, carbohydrateG: 0, fatG: 0, entries: 0 };
  for (const log of logs ?? []) {
    const f = log?.food;
    if (!f || !Number.isFinite(log.grams) || log.grams <= 0 || !Number.isFinite(f.grams) || f.grams <= 0) continue;
    const k = log.grams / f.grams;
    out.kcal += (f.kcal ?? 0) * k;
    out.proteinG += (f.proteinG ?? 0) * k;
    out.carbohydrateG += (f.carbohydrateG ?? 0) * k;
    out.fatG += (f.fatG ?? 0) * k;
    out.entries += 1;
  }
  return {
    kcal: Math.round(out.kcal),
    proteinG: Math.round(out.proteinG),
    carbohydrateG: Math.round(out.carbohydrateG),
    fatG: Math.round(out.fatG),
    entries: out.entries
  };
}
