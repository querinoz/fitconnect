"use client";

import { dashboardPathForRole, type UserRole } from "@/lib/auth";
import { authBackend } from "@/lib/auth/auth-backend";
import { setDemoSessionCookie } from "@/lib/auth/demo-session";
import { fetchFirebaseAuthUser } from "@/lib/auth/firebase-web-auth";
import { refreshServerSession } from "@/lib/auth/refresh-server-session";

function assignLocation(href: string) {
  window.location.assign(href);
}

/**
 * Repair the server cookie from the live Firebase user.
 * Returns false when Firebase Auth has no current user (demo / signed out).
 */
export async function resumeFirebaseServerSession(): Promise<boolean> {
  if (authBackend() !== "firebase") return false;
  const user = await fetchFirebaseAuthUser();
  if (!user) return false;
  return refreshServerSession(user, { force: true });
}

/**
 * "Already signed in" continue path.
 * Firebase users refresh `fc-firebase-id` before navigation.
 * Demo users keep the demo cookie. Non-demo ids never get a demo cookie.
 */
export async function continueSignedInSession(
  userId: string,
  target: string,
  assign: (href: string) => void = assignLocation
): Promise<"firebase" | "demo"> {
  if (authBackend() === "firebase") {
    await resumeFirebaseServerSession();
    assign(target);
    return "firebase";
  }
  setDemoSessionCookie(userId);
  assign(target);
  return "demo";
}

export function signedInRedirectTarget(input: {
  role: UserRole;
  redirectOverride?: string;
  nextPath?: string;
}): string {
  return input.redirectOverride ?? input.nextPath ?? dashboardPathForRole(input.role);
}
