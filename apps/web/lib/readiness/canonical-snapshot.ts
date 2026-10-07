import type { PrismaClient } from "@prisma/client";

/**
 * Canonical readiness lives in public.readiness_snapshots (migration 016).
 * Production does not have Prisma "AthleteProfile". This module never reads it.
 */
export type CanonicalReadinessRow = {
  score: number;
  hrvMs: number | null;
  sleepHours: number | null;
  sleepEfficiency: number | null;
  strainScore: number | null;
  recoveryStatus: "green" | "amber" | "red" | null;
  capturedAt: string | null;
};

export type ReadinessSqlClient = Pick<PrismaClient, "$queryRaw" | "$executeRaw">;

type SnapshotQueryRow = {
  score: unknown;
  hrv_ms: unknown;
  sleep_hours: unknown;
  sleep_efficiency: unknown;
  strain_score: unknown;
  recovery_status: unknown;
  captured_at: unknown;
};

export function isMissingRelationError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? String((err as { code: unknown }).code) : "";
  if (code === "42P01" || code === "P2021") return true;
  const meta = "meta" in err ? (err as { meta?: { code?: unknown } }).meta : undefined;
  return String(meta?.code ?? "") === "42P01";
}

function asNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function asRecovery(value: unknown): CanonicalReadinessRow["recoveryStatus"] {
  if (value === "green" || value === "amber" || value === "red") return value;
  if (value === "GREEN") return "green";
  if (value === "AMBER") return "amber";
  if (value === "RED") return "red";
  return null;
}

function asCapturedAt(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string" && value.trim()) return value;
  return null;
}

export async function readLatestReadinessSnapshot(
  db: ReadinessSqlClient,
  userId: string
): Promise<CanonicalReadinessRow | null> {
  const rows = await db.$queryRaw<SnapshotQueryRow[]>`
    select score, hrv_ms, sleep_hours, sleep_efficiency, strain_score, recovery_status, captured_at
    from public.readiness_snapshots
    where user_id = ${userId}
    order by captured_at desc
    limit 1
  `;
  const row = rows[0];
  if (!row) return null;
  const score = asNumber(row.score);
  if (score == null) return null;
  return {
    score,
    hrvMs: asNumber(row.hrv_ms),
    sleepHours: asNumber(row.sleep_hours),
    sleepEfficiency: asNumber(row.sleep_efficiency),
    strainScore: asNumber(row.strain_score),
    recoveryStatus: asRecovery(row.recovery_status),
    capturedAt: asCapturedAt(row.captured_at)
  };
}

export async function insertReadinessSnapshot(
  db: ReadinessSqlClient,
  input: {
    userId: string;
    score: number;
    hrvMs: number;
    sleepHours: number;
    sleepEfficiency: number;
    strainScore: number;
    recoveryStatus: "green" | "amber" | "red";
    source: string;
  }
): Promise<void> {
  await db.$executeRaw`
    insert into public.readiness_snapshots (
      user_id, score, hrv_ms, sleep_hours, sleep_efficiency, strain_score,
      recovery_status, formula_version, source
    ) values (
      ${input.userId},
      ${input.score},
      ${input.hrvMs},
      ${input.sleepHours},
      ${input.sleepEfficiency},
      ${input.strainScore},
      ${input.recoveryStatus},
      'utils-v1',
      ${input.source}
    )
  `;
}
