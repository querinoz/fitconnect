import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { getPgPool } from "@/lib/db/pg-pool";
import { deletePhoto, getPhotoBytes } from "@/lib/spots/community";
import { dbUnavailable } from "@/lib/spots/route-guards";

type Ctx = { params: Promise<{ photoId: string }> };

/** Serves sanitised bytes only for visible photos of public spots. */
export async function GET(request: Request, ctx: Ctx) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  if (!getPgPool()) return dbUnavailable();
  const { photoId } = await ctx.params;
  const photo = await getPhotoBytes(photoId);
  if (!photo) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return new NextResponse(new Uint8Array(photo.data), {
    headers: {
      "content-type": photo.mime,
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cache-control": "private, max-age=3600"
    }
  });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  if (auth.demo) return NextResponse.json({ error: "demo_read_only" }, { status: 403 });
  if (!getPgPool()) return dbUnavailable();
  const { photoId } = await ctx.params;
  const ok = await deletePhoto(photoId, auth.user.id);
  return NextResponse.json({ deleted: ok }, { status: ok ? 200 : 404 });
}
