import { NextResponse } from "next/server";
import { recalcReadinessFromActivities } from "@/lib/readiness/recalc-from-activities";
import { resolveIntegrationAthlete } from "@/lib/integrations/strava/route-auth";
import { getPrisma } from "@/lib/db/client";
import { createSupabaseRlsClient } from "@/lib/identity/supabase-rls-client";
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

  // No direct DB (e.g. local DEMO API): read the caller's own snapshot through RLS with their JWT.
  if (!prisma) {
    const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
    const rls = bearer ? createSupabaseRlsClient(bearer) : null;
    if (rls) {
      const { data } = await rls
        .from("readiness_snapshots")
        .select("score, hrv_ms, sleep_hours, captured_at, source")
        .eq("user_id", auth.athleteId)
        .order("captured_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const row = data as { score: number | null; hrv_ms: number | null; sleep_hours: number | null; captured_at: string | null; source: string | null } | null;
      if (row?.score != null && row.score !== 0) {
        return NextResponse.json({
          score: Number(row.score),
          source: "snapshot",
          provider: row.source === "demo_simulated" ? "DEMO_SIMULATED" : "FITCONNECT",
          confidence: "derived",
          unit: "score",
          measuredAt: row.captured_at,
          hrvMs: row.hrv_ms == null ? null : Number(row.hrv_ms),
          sleepHours: row.sleep_hours == null ? null : Number(row.sleep_hours),
          restingHrBpm: null
        });
      }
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
