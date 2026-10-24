import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import {
  createNotificationPersisted,
  listNotificationsPersisted,
  markNotificationReadPersisted,
  NotificationsUnavailableError
} from "@/lib/db/user-notifications";

function unavailable(e: unknown) {
  if (e instanceof NotificationsUnavailableError) {
    return NextResponse.json({ error: "notifications_unavailable", status: "UNAVAILABLE" }, { status: 503 });
  }
  return NextResponse.json({ error: "notifications_failed", status: "UNAVAILABLE" }, { status: 503 });
}
import { hasEntitlement } from "@/lib/identity/access";
import { coachCanAccessAthlete } from "@/lib/coach/roster-repository";

export async function GET(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;
  try {
    const { items, source } = await listNotificationsPersisted(auth.user.id);
    const notifications = items.map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      deepLink: n.deepLink,
      read: n.read,
      createdAt: n.createdAt
    }));
    return NextResponse.json({ notifications, source });
  } catch (e) {
    return unavailable(e);
  }
}

/** Test/dev helper + coach→athlete fanout may POST; production push uses FCM. */
export async function POST(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;
  const body = (await req.json().catch(() => null)) as {
    title?: string;
    body?: string;
    deepLink?: string | null;
    userId?: string;
  } | null;
  if (!body?.title?.trim() || !body?.body?.trim()) {
    return NextResponse.json({ error: "title_and_body_required" }, { status: 400 });
  }
  const targetUserId = body.userId?.trim() || auth.user.id;
  if (targetUserId !== auth.user.id && auth.user.role !== "admin") {
    // Coach → athlete fan-out needs a live coach plan AND a consented relationship with that athlete.
    if (!hasEntitlement(auth.access, "coach")) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }
    const link = await coachCanAccessAthlete({ coachId: auth.user.id, athleteId: targetUserId, scope: "training" });
    if (!link.ok) {
      return NextResponse.json({ error: "forbidden", reason: link.reason }, { status: 403 });
    }
  }
  try {
    const { row, source } = await createNotificationPersisted({
      userId: targetUserId,
      title: body.title,
      body: body.body,
      deepLink: body.deepLink
    });
    return NextResponse.json({ notification: row, source }, { status: 201 });
  } catch (e) {
    return unavailable(e);
  }
}

export async function PUT(req: Request) {
  return PATCH(req);
}

export async function PATCH(req: Request) {
  const auth = await requireAuth(req);
  if (!auth.ok) return auth.response;
  const body = (await req.json().catch(() => null)) as { id?: string } | null;
  if (!body?.id?.trim()) {
    return NextResponse.json({ error: "id_required" }, { status: 400 });
  }
  try {
    const { row: updated, source } = await markNotificationReadPersisted(auth.user.id, body.id);
    if (!updated) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
    return NextResponse.json({ notification: updated, source });
  } catch (e) {
    return unavailable(e);
  }
}
