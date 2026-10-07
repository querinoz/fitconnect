import { NextResponse } from "next/server";
import { recalcReadinessFromActivities } from "@/lib/readiness/recalc-from-activities";
import { resolveIntegrationAthlete } from "@/lib/integrations/strava/route-auth";
import { getPrisma } from "@/lib/db/client";
import {
  isMissingRelationError,
  readLatestReadinessSnapshot
} from "@/lib/readiness/canonical-snapshot";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const auth = await resolveIntegrationAthlete(request, searchParams.get("athleteId"));
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const recalc = await recalcReadinessFromActivities(auth.athleteId);
  if (recalc?.score != null) {
  return NextResponse.json({
    score: recalc.score,
    source: "strava",
    provider: "STRAVA",
    confidence: "derived",
    unit: "score",
    measuredAt: null,
    hrvMs: null,
    sleepHours: null,
    restingHrBpm: null
  });
  }

  const prisma = getPrisma();
  if (prisma) {
    try {
      const stored = await readLatestReadinessSnapshot(prisma, auth.athleteId);
      if (stored && stored.score !== 0) {
        return NextResponse.json({
          score: stored.score,
          source: "snapshot",
          provider: "FITCONNECT",
          confidence: "derived",
          unit: "score",
          measuredAt: stored.capturedAt,
          hrvMs: stored.hrvMs,
          sleepHours: stored.sleepHours,
          restingHrBpm: null
        });
      }
    } catch (err) {
      if (!isMissingRelationError(err)) throw err;
    }
  }

  return NextResponse.json({
    score: null,
    source: "insufficient_data",
    provider: "none",
    confidence: "missing",
    unit: "score",
    measuredAt: null,
    hrvMs: null,
    sleepHours: null,
    restingHrBpm: null
  });
}
