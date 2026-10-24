import { randomUUID } from "crypto";
import { getPrisma, isDatabaseConfigured } from "@/lib/db/client";
import { isProductionSecurityMode } from "@/lib/security/runtime";

export type UserNotificationRow = {
  id: string;
  userId: string;
  title: string;
  body: string;
  deepLink: string | null;
  read: boolean;
  createdAt: string;
};

const store = new Map<string, UserNotificationRow>();

export function resetNotificationsForTests() {
  store.clear();
}

export function listNotifications(userId: string): UserNotificationRow[] {
  return [...store.values()]
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createNotification(input: {
  userId: string;
  title: string;
  body: string;
  deepLink?: string | null;
}): UserNotificationRow {
  const row: UserNotificationRow = {
    id: `ntf-${randomUUID()}`,
    userId: input.userId,
    title: input.title,
    body: input.body,
    deepLink: input.deepLink ?? null,
    read: false,
    createdAt: new Date().toISOString()
  };
  store.set(row.id, row);
  return row;
}

export function markNotificationRead(
  userId: string,
  id: string
): UserNotificationRow | null {
  const row = store.get(id);
  if (!row || row.userId !== userId) return null;
  const next = { ...row, read: true };
  store.set(id, next);
  return next;
}

// --- Persistent store (public.user_notifications, migration 016; keyed by Firebase UID text) ---
// No new migration needed: the table + own-row RLS already exist. Server access goes through Prisma.

export type NotificationSource = "postgres" | "memory";
export class NotificationsUnavailableError extends Error {
  constructor() {
    super("notifications_unavailable");
  }
}

type DbRow = {
  id: string;
  recipient_id: string;
  payload: { title?: string; body?: string; deepLink?: string | null } | null;
  read_at: Date | string | null;
  created_at: Date | string;
};

function fromDb(r: DbRow): UserNotificationRow {
  const p = r.payload ?? {};
  return {
    id: r.id,
    userId: r.recipient_id,
    title: String(p.title ?? ""),
    body: String(p.body ?? ""),
    deepLink: p.deepLink ?? null,
    read: r.read_at != null,
    createdAt: new Date(r.created_at).toISOString()
  };
}

/** Postgres when configured; in-memory only outside production; otherwise UNAVAILABLE. */
function backend(): { kind: "postgres"; prisma: NonNullable<ReturnType<typeof getPrisma>> } | { kind: "memory" } {
  const prisma = getPrisma();
  if (prisma && isDatabaseConfigured()) return { kind: "postgres", prisma };
  if (isProductionSecurityMode()) throw new NotificationsUnavailableError();
  return { kind: "memory" };
}

export async function listNotificationsPersisted(
  userId: string
): Promise<{ items: UserNotificationRow[]; source: NotificationSource }> {
  const b = backend();
  if (b.kind === "memory") return { items: listNotifications(userId), source: "memory" };
  const rows = await b.prisma.$queryRaw<DbRow[]>`
    select id, recipient_id, payload, read_at, created_at
    from public.user_notifications
    where recipient_id = ${userId}
    order by created_at desc
    limit 100`;
  return { items: rows.map(fromDb), source: "postgres" };
}

export async function createNotificationPersisted(input: {
  userId: string;
  title: string;
  body: string;
  deepLink?: string | null;
}): Promise<{ row: UserNotificationRow; source: NotificationSource }> {
  const b = backend();
  if (b.kind === "memory") return { row: createNotification(input), source: "memory" };
  const payload = JSON.stringify({ title: input.title, body: input.body, deepLink: input.deepLink ?? null });
  const rows = await b.prisma.$queryRaw<DbRow[]>`
    insert into public.user_notifications (recipient_id, type, payload)
    values (${input.userId}, 'message', ${payload}::jsonb)
    returning id, recipient_id, payload, read_at, created_at`;
  return { row: fromDb(rows[0]), source: "postgres" };
}

export async function markNotificationReadPersisted(
  userId: string,
  id: string
): Promise<{ row: UserNotificationRow | null; source: NotificationSource }> {
  const b = backend();
  if (b.kind === "memory") return { row: markNotificationRead(userId, id), source: "memory" };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { row: null, source: "postgres" };
  const rows = await b.prisma.$queryRaw<DbRow[]>`
    update public.user_notifications
    set read_at = coalesce(read_at, now())
    where id = ${id}::uuid and recipient_id = ${userId}
    returning id, recipient_id, payload, read_at, created_at`;
  return { row: rows[0] ? fromDb(rows[0]) : null, source: "postgres" };
}

