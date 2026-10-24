import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { hasEntitlement } from "@/lib/identity/access";
import { getPgPool, pgQuery } from "@/lib/db/pg-pool";

/**
 * Import job status, admin only. Imports themselves run from the worker/CLI
 * (scripts/spots/import-osm.mts); there is deliberately no HTTP endpoint that starts one.
 */
export async function GET(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  if (auth.demo || !hasEntitlement(auth.access, "admin")) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!getPgPool()) return NextResponse.json({ error: "spots_db_unavailable" }, { status: 503 });
  try {
    const batches = await pgQuery(
      `SELECT id, provider, region_key, mode, status, licence, source_timestamp, started_at, finished_at,
              fetched, accepted, inserted, updated, unchanged, skipped, duplicates, jsonb_array_length(errors) AS error_count
       FROM public.spot_import_batches ORDER BY started_at DESC LIMIT 50`
    );
    return NextResponse.json({ batches });
  } catch {
    return NextResponse.json({ error: "migration_044_not_applied" }, { status: 503 });
  }
}
