import { describe, expect, it, vi } from "vitest";
import { badgeText, createApi, parsePersona, parseToday, parseUnread } from "../src/lib/api";

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("api client", () => {
  it("sends the session cookie (credentials: include) and never an Authorization header", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(200, { notifications: [] }));
    await createApi("https://fitconnect-phi.vercel.app", fetcher).unread();
    const [url, init] = fetcher.mock.calls[0];
    expect(url).toBe("https://fitconnect-phi.vercel.app/api/v1/notifications");
    expect(init.credentials).toBe("include");
    expect(JSON.stringify(init.headers)).not.toMatch(/authorization/i);
  });

  it("maps 401 to signed_out, network failure to offline, 500 to error", async () => {
    expect(await createApi("x", vi.fn().mockResolvedValue(json(401, {}))).today()).toMatchObject({ ok: false, reason: "signed_out" });
    expect(await createApi("x", vi.fn().mockRejectedValue(new TypeError("net"))).today()).toMatchObject({ ok: false, reason: "offline" });
    expect(await createApi("x", vi.fn().mockResolvedValue(json(500, {}))).today()).toMatchObject({ ok: false, reason: "error" });
  });

  it("parses today's workout without inventing values", () => {
    const w = parseToday({
      identityComplete: true,
      today: { trainingLoadLabel: "HIGH", readinessScore: 72, session: { durationMin: 45, explanation: { what: "Força: corpo inteiro" } } }
    });
    expect(w).toEqual({ title: "Força: corpo inteiro", durationMin: 45, load: "HIGH", readinessScore: 72, identityComplete: true });
    const empty = parseToday({});
    expect(empty).toEqual({ title: null, durationMin: null, load: "UNKNOWN", readinessScore: null, identityComplete: true });
    expect(parseToday({ today: { trainingLoadLabel: "EXTREME" } }).load).toBe("UNKNOWN");
  });

  it("counts only unread notifications", () => {
    expect(parseUnread({ notifications: [{ read: false }, { read: true }, { read: false }] })).toBe(2);
    expect(parseUnread({})).toBe(0);
  });

  it("persona: posts trimmed, capped message and validates the reply", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(200, { message: "Olá" }));
    const r = await createApi("https://fitconnect-phi.vercel.app", fetcher).persona(`  ${"a".repeat(1200)}  `, "maya");
    expect(r).toEqual({ ok: true, data: { message: "Olá" } });
    const body = JSON.parse(fetcher.mock.calls[0][1].body);
    expect(body.message).toHaveLength(1000);
    expect(body.persona).toBe("maya");
    expect(() => parsePersona({})).toThrow();
  });

  it("badge text", () => {
    expect(badgeText(0)).toBe("");
    expect(badgeText(7)).toBe("7");
    expect(badgeText(250)).toBe("99+");
    expect(badgeText(Number.NaN)).toBe("");
  });
});
