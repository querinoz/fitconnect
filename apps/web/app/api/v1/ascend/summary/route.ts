import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { createSupabaseRlsClient } from "@/lib/identity/supabase-rls-client";

type Activity = { sport: string; started_at: string; distance_m: number | null; duration_ms: number | null; demo_labeled: boolean | null };
type Goal = { title: string; metric: string; target: number };

const DAY = 86_400_000;

/**
 * Ascend overview tiles from the caller's own rows (RLS, Firebase JWT): weekly performance,
 * acute:chronic load, 7-day readiness trend and goals progress. Nothing is invented: every field is
 * null when its source rows are missing. `demo` is true when any source row is DEMO-labelled.
 */
export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  if (!auth.accessToken) return NextResponse.json({ error: "token_required" }, { status: 401 });
  const rls = createSupabaseRlsClient(auth.accessToken);
  if (!rls) return NextResponse.json({ error: "supabase_not_configured" }, { status: 503 });
  const uid = auth.user.id;
  const now = Date.now();

  const { data: actData } = await rls
    .from("activities")
    .select("sport, started_at, distance_m, duration_ms, demo_labeled")
    .eq("user_id", uid)
    .gte("started_at", new Date(now - 28 * DAY).toISOString());
  const acts = (actData ?? []) as Activity[];
  const { data: rdData } = await rls
    .from("readiness_snapshots")
    .select("score, captured_at, source")
    .eq("user_id", uid)
    .gte("captured_at", new Date(now - 14 * DAY).toISOString());
  const rd = (rdData ?? []) as { score: number; captured_at: string; source: string | null }[];
  const goalsRes = await rls.from("athlete_goals").select("title, metric, target").eq("user_id", uid);
  const goals = (goalsRes.error ? [] : goalsRes.data ?? []) as Goal[];

  const inLast = (iso: string, days: number) => now - Date.parse(iso) <= days * DAY;
  const week = acts.filter((a) => inLast(a.started_at, 7));
  const minutes = (xs: Activity[]) => xs.reduce((s, a) => s + (a.duration_ms ?? 0) / 60_000, 0);
  const km = (xs: Activity[]) => xs.reduce((s, a) => s + (a.distance_m ?? 0) / 1000, 0);

  const performance = acts.length
    ? { sessions7d: week.length, sessions28d: acts.length, km7d: Math.round(km(week) * 10) / 10, minutes7d: Math.round(minutes(week)) }
    : null;
  const chronicWeekly = minutes(acts) / 4;
  const load = acts.length && chronicWeekly > 0
    ? { acwr: Math.round((minutes(week) / chronicWeekly) * 100) / 100, minutes7d: Math.round(minutes(week)) }
    : null;
  const avg = (xs: number[]) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : null);
  const last7 = avg(rd.filter((r) => inLast(r.captured_at, 7)).map((r) => Number(r.score)));
  const prev7 = avg(rd.filter((r) => !inLast(r.captured_at, 7)).map((r) => Number(r.score)));
  const trend = last7 != null && prev7 != null ? { readinessAvg7d: Math.round(last7), deltaVsPrev7d: Math.round(last7 - prev7) } : null;

  const goalItems = goals.map((g) => {
    const current =
      g.metric === "sessions_week" ? week.length :
      g.metric === "distance_km_week" ? Math.round(km(week) * 10) / 10 :
      g.metric === "readiness_avg" ? (last7 == null ? null : Math.round(last7)) : null;
    return { title: g.title, metric: g.metric, target: Number(g.target), current, met: current != null && current >= Number(g.target) };
  });

  const demo = acts.some((a) => a.demo_labeled) || rd.some((r) => r.source === "demo_simulated");
  return NextResponse.json({
    performance,
    load,
    trend,
    goals: goalItems.length ? { total: goalItems.length, met: goalItems.filter((g) => g.met).length, items: goalItems } : null,
    demo
  });
}
