import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { deleteReview, getCommunity, parseReviewInput, upsertReview } from "@/lib/spots/community";

type Ctx = { params: Promise<{ id: string }> };

/** Create or edit the caller's single review (0-5 whole stars and/or comment up to 280 chars). */
export async function PUT(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: true });
  if (!g.ok) return g.response;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = parseReviewInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const review = await upsertReview(id, g.auth.user.id, parsed.value);
  if (!review) return NextResponse.json({ error: "save_failed" }, { status: 503 });
  const community = await getCommunity(id, g.auth.user.id);
  return NextResponse.json({ review, community });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: true });
  if (!g.ok) return g.response;
  const removed = await deleteReview(id, g.auth.user.id);
  const community = await getCommunity(id, g.auth.user.id);
  return NextResponse.json({ removed, community }, { status: removed ? 200 : 404 });
}
