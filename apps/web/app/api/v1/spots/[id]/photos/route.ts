import { NextResponse } from "next/server";
import { communityGate } from "@/lib/spots/route-guards";
import { addPhoto, listPhotos } from "@/lib/spots/community";
import { PHOTO_MAX_BYTES } from "@/lib/spots/image-sanitize";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const g = await communityGate(request, id, { write: false });
  if (!g.ok) return g.response;
  return NextResponse.json({ photos: await listPhotos(id, g.auth.user.id) });
}

/** multipart/form-data with one `file`. Format is sniffed server-side; metadata is stripped. */
export async function POST(request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const len = Number(request.headers.get("content-length") ?? "0");
  if (len > PHOTO_MAX_BYTES + 64 * 1024) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const g = await communityGate(request, id, { write: true });
  if (!g.ok) return g.response;
  let file: File | null = null;
  try {
    const form = await request.formData();
    const f = form.get("file");
    file = f instanceof File ? f : null;
  } catch {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }
  if (!file) return NextResponse.json({ error: "file_required" }, { status: 400 });
  if (file.size > PHOTO_MAX_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const result = await addPhoto(id, g.auth.user.id, bytes);
  if (!result.ok) {
    const status = result.error === "too_large" ? 413 : result.error === "limit_reached" ? 429 : result.error === "duplicate" ? 409 : 415;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json({ photo: result.photo }, { status: 201 });
}
