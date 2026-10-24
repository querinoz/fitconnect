import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAuth = vi.fn();
const queryRaw = vi.fn();
let dbConfigured = true;

vi.mock("@/lib/api/require-auth", () => ({ requireAuth: (...a: unknown[]) => requireAuth(...a) }));
vi.mock("@/lib/db/client", () => ({
  getPrisma: () => (dbConfigured ? { $queryRaw: (...a: unknown[]) => queryRaw(...a) } : null),
  isDatabaseConfigured: () => dbConfigured
}));

import { GET } from "@/app/api/v1/workout-sessions/route";

const rows = [
  { id: "a-private", user_id: "alice", provider: "MANUAL", visibility: "private", shareable: true },
  { id: "a-followers", user_id: "alice", provider: "GPS", visibility: "followers", shareable: true },
  { id: "a-public", user_id: "alice", provider: "GPS", visibility: "public", shareable: true },
  { id: "a-strava-public", user_id: "alice", provider: "STRAVA", visibility: "public", shareable: false }
];

const get = (q = "") => GET(new Request(`http://localhost/api/v1/workout-sessions${q}`));

describe("GET /api/v1/workout-sessions identity + visibility", () => {
  beforeEach(() => {
    dbConfigured = true;
    requireAuth.mockReset();
    queryRaw.mockReset();
    queryRaw.mockResolvedValue(rows);
  });

  it("owner sees all their own sessions", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "alice" } });
    const body = await (await get()).json();
    expect(body.items.map((r: { id: string }) => r.id)).toEqual(rows.map((r) => r.id));
  });

  it("another user never receives private, followers-only or Strava-origin rows", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "mallory" } });
    const body = await (await get("?userId=alice")).json();
    const ids = body.items.map((r: { id: string }) => r.id);
    expect(ids).not.toContain("a-private");
    expect(ids).not.toContain("a-followers");
    expect(ids).not.toContain("a-strava-public");
  });

  it("another user may see a public shareable session", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "mallory" } });
    const body = await (await get("?userId=alice")).json();
    expect(body.items.map((r: { id: string }) => r.id)).toEqual(["a-public"]);
  });

  it("unauthenticated is rejected", async () => {
    requireAuth.mockResolvedValue({ ok: false, response: new Response("{}", { status: 401 }) });
    expect((await get("?userId=alice")).status).toBe(401);
    expect(queryRaw).not.toHaveBeenCalled();
  });

  it("without a database reports UNAVAILABLE, never LOCAL_DEMO", async () => {
    dbConfigured = false;
    requireAuth.mockResolvedValue({ ok: true, user: { id: "alice" } });
    const res = await get();
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.status).toBe("UNAVAILABLE");
    expect(body.items).toEqual([]);
    expect(JSON.stringify(body)).not.toContain("LOCAL_DEMO");
  });
});
