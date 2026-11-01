import { NextResponse } from "next/server";
import { isAuthFailure, requireAthleteId } from "@/lib/api/require-auth";
import { getBodyMetrics, upsertBodyMetrics } from "@/lib/db/body-metrics";
import { createSupabaseRlsClient } from "@/lib/identity/supabase-rls-client";

/** Latest weight + today's confirmed food kcal from the caller's own rows (RLS, user JWT). Hydration has no table: 0. */
async function readOwnBodyMetrics(req: Request, athleteId: string) {
  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  const rls = bearer ? createSupabaseRlsClient(bearer) : null;
  if (!rls) return null;
  const { data: w } = await rls
    .from("body_weight_entries")
    .select("weight_kg, recorded_at, source")
    .eq("user_id", athleteId)
    .order("recorded_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const today = new Date().toISOString().slice(0, 10);
  const { data: logs } = await rls
    .from("nutrition_food_logs")
    .select("grams, food_snapshot")
    .eq("user_id", athleteId)
    .eq("date_iso", today);
  // food_snapshot is a FoodRecord: kcal per its own `grams` serving.
  const kcal = ((logs ?? []) as { grams: number; food_snapshot: { kcal?: number; grams?: number } | null }[])
    .reduce((s, l) => {
      const per = Number(l.food_snapshot?.grams ?? 0);
      return per > 0 ? s + (Number(l.food_snapshot?.kcal ?? 0) * Number(l.grams)) / per : s;
    }, 0);
  const weight = w as { weight_kg: number; recorded_at: string; source: string | null } | null;
  if (!weight && kcal === 0) return null;
  return {
    source: weight?.source === "demo_simulated" ? "demo_simulated" : "supabase",
    metrics: {
      athleteId,
      weightKg: weight ? Number(weight.weight_kg) : 0,
      hydrationLiters: 0,
      nutritionKcal: Math.round(kcal),
      updatedAt: weight?.recorded_at ?? null
    }
  };
}

export async function GET(req: Request) {
  const resolved = await requireAthleteId(req);
  if (isAuthFailure(resolved)) return resolved.response;
  const metrics = getBodyMetrics(resolved.athleteId);
  if (!metrics) {
    const fromDb = await readOwnBodyMetrics(req, resolved.athleteId);
    if (fromDb) return NextResponse.json({ metrics: fromDb.metrics, source: fromDb.source });
    return NextResponse.json({
      metrics: {
        athleteId: resolved.athleteId,
        weightKg: 0,
        hydrationLiters: 0,
        nutritionKcal: 0,
        updatedAt: null
      },
      source: "empty"
    });
  }
  return NextResponse.json({ metrics, source: "memory" });
}

export async function PUT(req: Request) {
  const resolved = await requireAthleteId(req);
  if (isAuthFailure(resolved)) return resolved.response;
  const body = (await req.json().catch(() => null)) as {
    weightKg?: number;
    hydrationLiters?: number;
    nutritionKcal?: number;
    athleteId?: string;
  } | null;
  if (body?.athleteId && body.athleteId !== resolved.athleteId) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const metrics = upsertBodyMetrics({
    athleteId: resolved.athleteId,
    weightKg: body?.weightKg,
    hydrationLiters: body?.hydrationLiters,
    nutritionKcal: body?.nutritionKcal
  });
  return NextResponse.json({ metrics, source: "memory" });
}
