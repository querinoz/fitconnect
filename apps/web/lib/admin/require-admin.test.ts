import { beforeEach, describe, expect, it, vi } from "vitest";
import { testAccess } from "@/lib/identity/test-access";

const requireAuthMock = vi.fn();
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => undefined }));
vi.mock("@/lib/api/require-auth", () => ({ requireAuth: (...a: unknown[]) => requireAuthMock(...a) }));

import { assertAdminServer, checkAdminServer } from "./require-admin";

function authed(access: ReturnType<typeof testAccess>) {
  return { ok: true, user: { id: access.uid, role: access.admin ? "admin" : access.activeMode }, demo: false, access };
}

describe("server-side admin authorization", () => {
  beforeEach(() => requireAuthMock.mockReset());

  it("unauthenticated → denied", async () => {
    requireAuthMock.mockResolvedValue({ ok: false, response: new Response(null, { status: 401 }) });
    expect(await checkAdminServer()).toEqual({ ok: false, reason: "unauthenticated" });
  });

  it("athlete → forbidden", async () => {
    requireAuthMock.mockResolvedValue(authed(testAccess({ uid: "a1" })));
    expect(await checkAdminServer()).toEqual({ ok: false, reason: "forbidden" });
  });

  it("coach (paid) is not admin", async () => {
    requireAuthMock.mockResolvedValue(authed(testAccess({ uid: "c1", coach: true })));
    await expect(assertAdminServer()).rejects.toThrow(/admin_forbidden/);
  });

  it("server-assigned admin → allowed", async () => {
    requireAuthMock.mockResolvedValue(authed(testAccess({ uid: "adm", admin: true })));
    expect(await checkAdminServer()).toEqual({ ok: true, uid: "adm" });
  });
});
