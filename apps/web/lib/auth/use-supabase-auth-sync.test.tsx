import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

const tokenListener = vi.hoisted(() => ({
  current: null as ((user: { uid: string; getIdToken: (force?: boolean) => Promise<string> } | null) => void) | null
}));

const firebaseUser = vi.hoisted(() => ({
  uid: "firebase-uid-1",
  email: null as string | null,
  displayName: "Athlete",
  photoURL: null as string | null,
  getIdToken: vi.fn(async () => "header.payload.sig")
}));

const authState = vi.hoisted(() => ({
  currentUser: firebaseUser as typeof firebaseUser | null
}));

vi.mock("@/lib/auth/auth-backend", () => ({
  authBackend: () => "firebase"
}));

vi.mock("@/lib/auth/supabase-browser-auth", () => ({
  signOutSession: vi.fn()
}));

vi.mock("@/lib/identity/client", () => ({
  bootstrapProfile: vi.fn(async () => null),
  applyIdentityToAuthUser: (user: unknown) => user
}));

vi.mock("@/lib/firebase/client", () => ({
  initFirebaseClient: vi.fn(async () => ({ name: "test-app" }))
}));

vi.mock("firebase/auth", () => ({
  getAuth: () => authState,
  onIdTokenChanged: (_auth: unknown, cb: typeof tokenListener.current) => {
    tokenListener.current = cb;
    return () => {
      tokenListener.current = null;
    };
  }
}));

import { useAuthStore } from "@/lib/auth-store";
import { useSupabaseAuthSync } from "./use-supabase-auth-sync";

afterEach(() => {
  tokenListener.current = null;
  authState.currentUser = firebaseUser;
  firebaseUser.getIdToken.mockClear();
  useAuthStore.setState({ user: null, registered: [] });
  vi.unstubAllGlobals();
});

describe("useSupabaseAuthSync session refresh", () => {
  it("posts the server session on id token changes without forcing rotation", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useSupabaseAuthSync());
    await waitFor(() => expect(tokenListener.current).toBeTypeOf("function"));

    tokenListener.current?.(firebaseUser);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(firebaseUser.getIdToken).toHaveBeenCalledWith(false);
    const calls = fetchMock.mock.calls as unknown as Array<[string]>;
    expect(calls[0]?.[0]).toBe("/api/v1/identity/session");
  });

  it("forces a server-session refresh when the window regains focus", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useSupabaseAuthSync());
    await waitFor(() => expect(tokenListener.current).toBeTypeOf("function"));
    firebaseUser.getIdToken.mockClear();
    fetchMock.mockClear();

    window.dispatchEvent(new Event("focus"));

    await waitFor(() => expect(firebaseUser.getIdToken).toHaveBeenCalledWith(true));
    expect(fetchMock).toHaveBeenCalled();
  });

  it("does not post a session when the Firebase user signs out", async () => {
    const fetchMock = vi.fn(async () => ({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    renderHook(() => useSupabaseAuthSync());
    await waitFor(() => expect(tokenListener.current).toBeTypeOf("function"));
    fetchMock.mockClear();

    tokenListener.current?.(null);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
