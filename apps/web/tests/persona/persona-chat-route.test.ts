import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAuth = vi.fn();

vi.mock("@/lib/api/require-auth", () => ({
  requireAuth: (...args: unknown[]) => requireAuth(...args)
}));

import { POST } from "@/app/api/persona/chat/route";

describe("POST /api/persona/chat", () => {
  beforeEach(() => {
    requireAuth.mockReset();
  });

  it("rejects unauthenticated calls and ignores a client userId", async () => {
    requireAuth.mockResolvedValue({
      ok: false,
      response: new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { "content-type": "application/json" }
      })
    });

    const res = await POST(
      new Request("http://localhost/api/persona/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: "quantas calorias",
          userId: "user-current"
        })
      })
    );

    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("unauthorized");
    expect(JSON.stringify(body)).not.toContain("user-current");
    expect(JSON.stringify(body)).not.toContain("487");
  });

  it("derives the user id from the server session", async () => {
    requireAuth.mockResolvedValue({
      ok: true,
      user: { id: "firebase-uid-1", role: "athlete", email: "a@example.com" },
      supabaseUserId: "firebase-uid-1",
      accessToken: "token",
      demo: false,
      capabilities: ["athlete"],
      activeMode: "athlete",
      access: { capabilities: ["athlete"], activeMode: "athlete", admin: false }
    });

    const res = await POST(
      new Request("http://localhost/api/persona/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: "quantas calorias",
          userId: "user-current"
        })
      })
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.grounded).toBe(false);
    expect(body.message).not.toContain("487");
    expect(body.message).not.toContain("user-current");
    expect(JSON.stringify(body)).not.toContain("user-current");
  });
});
