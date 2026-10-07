import { afterEach, describe, expect, it, vi } from "vitest";
import { postFirebaseIdToken, refreshServerSession } from "./refresh-server-session";

const TOKEN = "header.payload.sig";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("refreshServerSession", () => {
  it("posts the current ID token without forcing a rotation", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const getIdToken = vi.fn(async () => TOKEN);

    await expect(refreshServerSession({ getIdToken })).resolves.toBe(true);

    expect(getIdToken).toHaveBeenCalledWith(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/v1/identity/session");
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("Authorization")).toBe(`Bearer ${TOKEN}`);
    expect(JSON.parse(String(init.body))).toEqual({ idToken: TOKEN });
  });

  it("forces a new ID token when asked", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const getIdToken = vi.fn(async () => TOKEN);

    await refreshServerSession({ getIdToken }, { force: true });

    expect(getIdToken).toHaveBeenCalledWith(true);
  });

  it("returns false when the session endpoint rejects the token", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false })));
    await expect(
      postFirebaseIdToken(TOKEN)
    ).resolves.toBe(false);
  });

  it("returns false when the network fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("offline");
    }));
    await expect(
      refreshServerSession({ getIdToken: async () => TOKEN }, { force: true })
    ).resolves.toBe(false);
  });
});
