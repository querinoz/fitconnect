import { NextResponse } from "next/server";
import { getAthleteReadiness } from "@/lib/db/repository";
import { isAuthFailure, requireAthleteId } from "@/lib/api/require-auth";
import { createSupabaseRlsClient } from "@/lib/identity/supabase-rls-client";

/** No direct DB (local DEMO API): read the caller's own latest snapshot through RLS with their JWT. */
async function readViaRls(req: Request, athleteId: string) {
  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  const rls = bearer ? createSupabaseRlsClient(bearer) : null;
  if (!rls) return null;
  const { data } = await rls
    .from("readiness_snapshots")
    .select("score, hrv_ms, sleep_hours, sleep_efficiency, recovery_status, captured_at")
    .eq("user_id", athleteId)
    .order("captured_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const row = data as Record<string, unknown> | null;
  if (!row || row.score == null || row.hrv_ms == null || row.sleep_hours == null || row.recovery_status == null) return null;
  return {
    athleteId,
    score: Number(row.score),
    hrvMs: Number(row.hrv_ms),
    sleepHours: String(row.sleep_hours),
    sleepEfficiency: Number(row.sleep_efficiency ?? 0),
    recoveryStatus: row.recovery_status,
    capturedAt: String(row.captured_at)
  };
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ athleteId: string }> }
) {
  const { athleteId } = await params;
  const resolved = await requireAthleteId(req, athleteId);
  if (isAuthFailure(resolved)) return resolved.response;

  const data = (await getAthleteReadiness(resolved.athleteId)) ?? (await readViaRls(req, resolved.athleteId));
  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}
