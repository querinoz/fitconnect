import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { parseReportInput, reportSpot } from "@/lib/spots/community";

type Ctx = { params: Promise<{ id: string }> };

/** Report wrong information or suggest a correction. Goes to the moderation queue (server-only table). */
export async function POST(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: true });
  if (!g.ok) return g.response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = parseReportInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const ok = await reportSpot(id, g.auth.user.id, parsed.reason, parsed.note);
  return NextResponse.json({ received: ok }, { status: ok ? 201 : 503 });
}
