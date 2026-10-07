import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth/auth-backend", () => ({
  authBackend: vi.fn(() => "firebase")
}));

vi.mock("@/lib/auth/firebase-web-auth", () => ({
  fetchFirebaseAuthUser: vi.fn()
}));

import { authBackend } from "@/lib/auth/auth-backend";
import { fetchFirebaseAuthUser } from "@/lib/auth/firebase-web-auth";
import { DEMO_SESSION_COOKIE } from "@/lib/auth/demo-session";
import { continueSignedInSession, resumeFirebaseServerSession } from "./continue-signed-in";

const TOKEN = "header.payload.sig";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  document.cookie = `${DEMO_SESSION_COOKIE}=; Path=/; Max-Age=0`;
});

describe("already signed in", () => {
  it("refreshes the Firebase server session and does not set a demo cookie", async () => {
    vi.mocked(authBackend).mockReturnValue("firebase");
    const getIdToken = vi.fn(async () => TOKEN);
    vi.mocked(fetchFirebaseAuthUser).mockResolvedValue({ getIdToken } as never);
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    const assign = vi.fn();

    await expect(
      continueSignedInSession("firebase-uid-1", "/dashboard", assign)
    ).resolves.toBe("firebase");

    expect(getIdToken).toHaveBeenCalledWith(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/identity/session",
      expect.objectContaining({ method: "POST" })
    );
    expect(document.cookie).not.toContain(DEMO_SESSION_COOKIE);
    expect(assign).toHaveBeenCalledWith("/dashboard");
  });

  it("keeps the demo cookie for demo mode and does not call Firebase", async () => {
    vi.mocked(authBackend).mockReturnValue("demo");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const assign = vi.fn();

    await expect(
      continueSignedInSession("athlete", "/dashboard", assign)
    ).resolves.toBe("demo");

    expect(fetchFirebaseAuthUser).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.cookie).toContain(`${DEMO_SESSION_COOKIE}=athlete`);
    expect(assign).toHaveBeenCalledWith("/dashboard");
  });

  it("does not invent a demo cookie for a Firebase id when no Firebase user is present", async () => {
    vi.mocked(authBackend).mockReturnValue("firebase");
    vi.mocked(fetchFirebaseAuthUser).mockResolvedValue(null);
    const assign = vi.fn();

    await expect(resumeFirebaseServerSession()).resolves.toBe(false);
    await continueSignedInSession("firebase-uid-1", "/feed", assign);

    expect(document.cookie).not.toContain(DEMO_SESSION_COOKIE);
    expect(assign).toHaveBeenCalledWith("/feed");
  });
});
