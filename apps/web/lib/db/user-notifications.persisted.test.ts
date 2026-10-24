import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const queryRaw = vi.fn();
let db = false;
vi.mock("@/lib/db/client", () => ({
  getPrisma: () => (db ? { $queryRaw: (...a: unknown[]) => queryRaw(...a) } : null),
  isDatabaseConfigured: () => db
}));

import {
  createNotificationPersisted,
  listNotificationsPersisted,
  markNotificationReadPersisted,
  NotificationsUnavailableError,
  resetNotificationsForTests
} from "@/lib/db/user-notifications";

const dbRow = {
  id: "5f1b7d3e-0000-4000-8000-000000000001",
  recipient_id: "u1",
  payload: { title: "T", body: "B", deepLink: "/feed" },
  read_at: null,
  created_at: "2026-10-24T13:00:00.000Z"
};

describe("user notifications persistence", () => {
  beforeEach(() => {
    db = false;
    queryRaw.mockReset();
    resetNotificationsForTests();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("uses public.user_notifications when the database is configured", async () => {
    db = true;
    queryRaw.mockResolvedValue([dbRow]);
    const created = await createNotificationPersisted({ userId: "u1", title: "T", body: "B", deepLink: "/feed" });
    expect(created.source).toBe("postgres");
    expect(created.row).toMatchObject({ id: dbRow.id, userId: "u1", title: "T", read: false });
    const listed = await listNotificationsPersisted("u1");
    expect(listed.items).toHaveLength(1);
  });

  it("mark-read is scoped to the recipient and rejects non-uuid ids", async () => {
    db = true;
    queryRaw.mockResolvedValue([]);
    expect((await markNotificationReadPersisted("u2", dbRow.id)).row).toBeNull();
    const before = queryRaw.mock.calls.length;
    expect((await markNotificationReadPersisted("u1", "ntf-x")).row).toBeNull();
    expect(queryRaw.mock.calls.length).toBe(before);
  });

  it("falls back to memory only outside production", async () => {
    const r = await createNotificationPersisted({ userId: "u1", title: "T", body: "B" });
    expect(r.source).toBe("memory");
  });

  it("production without a database is UNAVAILABLE, never silently in-memory", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_DEMO_MODE", "false");
    await expect(listNotificationsPersisted("u1")).rejects.toBeInstanceOf(NotificationsUnavailableError);
  });
});
