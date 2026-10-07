"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { authBackend } from "@/lib/auth/auth-backend";
import { signOutSession } from "@/lib/auth/supabase-browser-auth";
import { clearDemoSessionCookie } from "@/lib/auth/demo-session";
import { applyIdentityToAuthUser, bootstrapProfile } from "@/lib/identity/client";
import { refreshServerSession } from "@/lib/auth/refresh-server-session";
import { initFirebaseClient } from "@/lib/firebase/client";
import { getAuth, onIdTokenChanged, type Auth } from "firebase/auth";

/**
 * Keeps Zustand auth aligned with Firebase Auth when demo mode is off.
 * Demo mode relies on persisted localStorage only.
 */
export function useSupabaseAuthSync() {
  useEffect(() => {
    if (authBackend() !== "firebase") return;
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;
    let auth: Auth | undefined;
    let lastUid: string | null = null;
    let lastForegroundAt = 0;

    const refreshForeground = () => {
      const user = auth?.currentUser;
      if (!user || cancelled) return;
      if (document.visibilityState === "hidden") return;
      const now = Date.now();
      if (now - lastForegroundAt < 2_000) return;
      lastForegroundAt = now;
      void refreshServerSession(user, { force: true });
    };

    window.addEventListener("focus", refreshForeground);
    document.addEventListener("visibilitychange", refreshForeground);

    void initFirebaseClient().then((app) => {
      if (!app || cancelled) return;
      auth = getAuth(app);
      unsubscribe = onIdTokenChanged(auth, (user) => {
        if (cancelled) return;
        if (!user) {
          lastUid = null;
          useAuthStore.getState().logout();
          return;
        }
        void refreshServerSession(user, { force: false });
        if (lastUid === user.uid) return;
        lastUid = user.uid;
        const mapped = {
          id: user.uid,
          username: (user.email ?? user.uid).split("@")[0] || user.uid.slice(0, 8),
          name: user.displayName || user.email || user.uid,
          email: user.email ?? "",
          role: "athlete" as const,
          athleteId: user.uid
        };
        void bootstrapProfile({
          email: user.email ?? undefined,
          displayName: user.displayName ?? undefined,
          avatarUrl: user.photoURL ?? undefined
        }).then((profile) => {
          if (cancelled) return;
          useAuthStore.getState().login(applyIdentityToAuthUser(mapped, profile));
        });
      });
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
      window.removeEventListener("focus", refreshForeground);
      document.removeEventListener("visibilitychange", refreshForeground);
    };
  }, []);
}

/** Log out demo Zustand state and Firebase session when configured. */
export async function logoutAuthSession() {
  useAuthStore.getState().logout();
  clearDemoSessionCookie();
  await signOutSession();
}
