import { computeReadiness, hasCompleteReadinessInputs } from "@/lib/readiness/compute";
import { getPrisma } from "@/lib/db/client";
import { listStravaActivities } from "@/lib/integrations/strava/repository";
import {
  insertReadinessSnapshot,
  isMissingRelationError,
  readLatestReadinessSnapshot,
  type ReadinessSqlClient
} from "@/lib/readiness/canonical-snapshot";

export async function recalcReadinessFromActivitiesOn(
  prisma: ReadinessSqlClient,
  athleteExternalId: string,
  listActivities: typeof listStravaActivities = listStravaActivities
) {
  const athlete = await readLatestReadinessSnapshot(prisma, athleteExternalId);
  if (!athlete || athlete.hrvMs == null || athlete.sleepHours == null || athlete.sleepEfficiency == null) {
    return null;
  }

  const activities = await listActivities(athleteExternalId, 7);
  const recentLoad = activities.reduce((s, a) => s + a.movingTimeSec / 60, 0);
  const strainScore = Math.min(100, Math.round(recentLoad / 3));

  const input = {
    hrvMs: athlete.hrvMs,
    baselineHrvMs: athlete.hrvMs,
    sleepHours: athlete.sleepHours,
    sleepEfficiency: athlete.sleepEfficiency,
    strainScore
  };
  if (!hasCompleteReadinessInputs(input) || !Number.isFinite(athlete.hrvMs) || athlete.hrvMs <= 0) {
    return null;
  }
  const score = computeReadiness(input);

  await insertReadinessSnapshot(prisma, {
    userId: athleteExternalId,
    score: score.score,
    hrvMs: athlete.hrvMs,
    sleepHours: athlete.sleepHours,
    sleepEfficiency: athlete.sleepEfficiency,
    strainScore,
    recoveryStatus: score.recoveryStatus,
    source: "strava"
  });

  return score;
}

export async function recalcReadinessFromActivities(athleteExternalId: string) {
  const prisma = getPrisma();
  if (!prisma) return null;
  try {
    return await recalcReadinessFromActivitiesOn(prisma, athleteExternalId);
  } catch (err) {
    if (isMissingRelationError(err)) return null;
    throw err;
  }
}
