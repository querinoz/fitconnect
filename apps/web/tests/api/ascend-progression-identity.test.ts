import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api/require-auth", () => ({
  requireAuth: async () => ({ ok: true, demo: true, user: { id: "me" } })
}));
vi.mock("@/lib/persistence/config", () => ({ persistenceReady: () => true, isMemoryPersistence: () => true }));
const getProgression = vi.fn(async (id: string) => ({ userId: id }));
const applyProgressionEvent = vi.fn(async (id: string) => ({ userId: id }));
vi.mock("@/lib/progression/server-store", () => ({
  getProgression: (id: string) => getProgression(id),
  applyProgressionEvent: (id: string) => applyProgressionEvent(id),
  patchProgression: vi.fn()
}));
vi.mock("@/lib/progression/supabase-repository", () => ({
  applyProgressionEventInSupabase: vi.fn(),
  getProgressionFromSupabase: vi.fn()
}));

import { GET, POST } from "@/app/api/v1/ascend/progression/route";

describe("ascend/progression ignores client userId (even with a demo session)", () => {
  it("GET reads only the session user", async () => {
    await GET(new Request("http://localhost/api/v1/ascend/progression?userId=victim"));
    expect(getProgression.mock.calls.every((c) => c[0] === "me")).toBe(true);
  });

  it("POST writes only the session user", async () => {
    await POST(
      new Request("http://localhost/api/v1/ascend/progression", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId: "e1", type: "workout_completed", userId: "victim" })
      })
    );
    expect(applyProgressionEvent.mock.calls.every((c) => c[0] === "me")).toBe(true);
  });
});
