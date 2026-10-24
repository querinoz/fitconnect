import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { setLike } from "@/lib/spots/community";

type Ctx = { params: Promise<{ id: string }> };

/** Idempotent like: POST = on, DELETE = off. The user id comes from the session only. */
async function handle(request: Request, ctx: Ctx, on: boolean) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: true });
  if (!g.ok) return g.response;
  const result = await setLike(id, g.auth.user.id, on);
  return NextResponse.json(result);
}

export const POST = (request: Request, ctx: Ctx) => handle(request, ctx, true);
export const DELETE = (request: Request, ctx: Ctx) => handle(request, ctx, false);
