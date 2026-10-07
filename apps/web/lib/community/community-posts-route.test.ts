import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/v1/community/posts/route";
import { requireAuth } from "@/lib/api/require-auth";
import { resetCommunityPostsForTests } from "@/lib/community/server-posts";

vi.mock("@/lib/api/require-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/require-auth")>();
  return {
    ...actual,
    requireAuth: vi.fn().mockResolvedValue({
      ok: true,
      user: { id: "demo-user", role: "athlete", email: "demo@fitconnect.app" },
      supabaseUserId: "demo-user",
      demo: true
    })
  };
});

describe("/api/v1/community/posts", () => {
  beforeEach(() => {
    resetCommunityPostsForTests();
  });

  it("does not list fabricated seed posts", async () => {
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.source).toBe("memory");
    expect(body.posts).toEqual([]);
  });

  it("does not publish an email or a stock face as the author", async () => {
    vi.mocked(requireAuth).mockResolvedValueOnce({
      ok: true,
      user: { id: "user-1", role: "athlete", email: "athlete@example.com" },
      supabaseUserId: "user-1",
      accessToken: "token",
      demo: false,
      capabilities: [],
      activeMode: "athlete",
      access: {
        admin: false,
        activeMode: "athlete",
        capabilities: [],
        entitlements: []
      }
    } as unknown as Awaited<ReturnType<typeof requireAuth>>);
    const res = await POST(
      new Request("http://localhost/api/v1/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: "Real check-in",
          kind: "Check-in",
          author: {
            name: "athlete@example.com",
            avatar: "https://i.pravatar.cc/200?img=8",
            sport: "Running"
          }
        })
      })
    );
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.post.author.name).toBe("Athlete");
    expect(body.post.author.avatar).toBe("");
    expect(JSON.stringify(body)).not.toContain("athlete@example.com");
    expect(JSON.stringify(body)).not.toContain("pravatar");
  });

  it("rejects a Strava provider on the social surface", async () => {
    const res = await POST(
      new Request("http://localhost/api/v1/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "Imported ride", kind: "Check-in", provider: "STRAVA" })
      })
    );
    expect(res.status).toBe(400);
    const listed = await (await GET()).json();
    expect(listed.posts).toEqual([]);
  });

  it("creates a user post via POST", async () => {
    const res = await POST(
      new Request("http://localhost/api/v1/community/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "Server-backed check-in", kind: "Check-in" })
      })
    );
    const body = await res.json();
    expect(res.status).toBe(201);
    expect(body.post.text).toBe("Server-backed check-in");
    expect(body.post.id).toMatch(/^c-user-/);

    const listed = await (await GET()).json();
    expect(listed.posts[0].id).toBe(body.post.id);
  });
});
