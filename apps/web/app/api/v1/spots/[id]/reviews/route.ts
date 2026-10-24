import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { listReviews } from "@/lib/spots/community";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: false });
  if (!g.ok) return g.response;
  const cursor = new URL(request.url).searchParams.get("cursor");
  return NextResponse.json(await listReviews(id, g.auth.user.id, cursor));
}
