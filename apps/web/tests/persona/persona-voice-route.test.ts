import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAuth = vi.fn();
const enforceRateLimit = vi.fn();
const speak = vi.fn();

vi.mock("@/lib/api/require-auth", () => ({ requireAuth: (...a: unknown[]) => requireAuth(...a) }));
vi.mock("@/lib/security/rate-limit", () => ({ enforceRateLimit: (...a: unknown[]) => enforceRateLimit(...a) }));
vi.mock("@fitconnect/ai", () => ({
  PersonaVoiceService: class {
    getDefaultVoice(persona: string, tone: string) {
      return { persona, tone };
    }
    speak(...a: unknown[]) {
      return speak(...a);
    }
  }
}));

import { POST } from "@/app/api/persona/voice/route";

const req = (body: unknown) =>
  new Request("http://localhost/api/persona/voice", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });

describe("POST /api/persona/voice", () => {
  beforeEach(() => {
    requireAuth.mockReset();
    enforceRateLimit.mockReset();
    speak.mockReset();
    enforceRateLimit.mockResolvedValue(null);
  });

  it("rejects unauthenticated calls before touching the TTS provider", async () => {
    requireAuth.mockResolvedValue({ ok: false, response: new Response("{}", { status: 401 }) });
    const res = await POST(req({ text: "ola" }));
    expect(res.status).toBe(401);
    expect(speak).not.toHaveBeenCalled();
  });

  it("applies the highcost rate limit", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "u1" } });
    enforceRateLimit.mockResolvedValue(new Response("{}", { status: 429 }));
    const res = await POST(req({ text: "ola" }));
    expect(res.status).toBe(429);
    expect(enforceRateLimit.mock.calls[0][1]).toBe("highcost");
    expect(speak).not.toHaveBeenCalled();
  });

  it("returns a generic error without the provider message", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "u1" } });
    speak.mockRejectedValue(new Error("ELEVENLABS secret-detail 401"));
    const res = await POST(req({ text: "ola" }));
    expect(res.status).toBe(502);
    const text = await res.text();
    expect(text).not.toContain("secret-detail");
    expect(JSON.parse(text).error).toBe("voice_unavailable");
  });

  it("rejects empty or oversized text", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "u1" } });
    expect((await POST(req({ text: "" }))).status).toBe(400);
    expect((await POST(req({ text: "x".repeat(2001) }))).status).toBe(400);
  });

  it("speaks for an authenticated user", async () => {
    requireAuth.mockResolvedValue({ ok: true, user: { id: "u1" } });
    speak.mockResolvedValue({ ok: true, mode: "offline" });
    const res = await POST(req({ text: "ola", persona: "maya" }));
    expect(res.status).toBe(200);
  });
});
