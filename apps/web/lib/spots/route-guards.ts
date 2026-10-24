import { NextResponse } from "next/server";
import { getPgPool } from "@/lib/db/pg-pool";
import { requireAuth, type AuthSuccess } from "@/lib/api/require-auth";
import { enforceRateLimit } from "@/lib/security/rate-limit";
import { assertPublicSpot } from "./community";

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function dbUnavailable() {
  return NextResponse.json({ error: "spots_db_unavailable" }, { status: 503 });
}

/**
 * Auth + DB + public-spot gate for community routes.
 * Demo sessions may read but never write community content (no fabricated likes/reviews).
 */
export async function communityGate(
  request: Request,
  spotId: string,
  opts: { write: boolean }
): Promise<{ ok: true; auth: AuthSuccess } | { ok: false; response: NextResponse }> {
  const auth = await requireAuth(request);
  if (!auth.ok) return { ok: false, response: auth.response };
  if (!UUID_RE.test(spotId)) return { ok: false, response: NextResponse.json({ error: "invalid_spot_id" }, { status: 400 }) };
  if (!getPgPool()) return { ok: false, response: dbUnavailable() };
  if (opts.write) {
    if (auth.demo) return { ok: false, response: NextResponse.json({ error: "demo_read_only" }, { status: 403 }) };
    const limited = await enforceRateLimit(request, "social");
    if (limited) return { ok: false, response: limited };
  }
  try {
    if (!(await assertPublicSpot(spotId))) return { ok: false, response: NextResponse.json({ error: "not_found" }, { status: 404 }) };
  } catch (err) {
    const code = typeof err === "object" && err && "code" in err ? String((err as { code: unknown }).code) : "";
    if (code === "42703" || code === "42P01") {
      return { ok: false, response: NextResponse.json({ error: "migration_044_not_applied" }, { status: 503 }) };
    }
    throw err;
  }
  return { ok: true, auth };
}
