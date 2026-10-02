import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { persistActiveMode } from "@/lib/identity/entitlements";
import { getIdentityProfile } from "@/lib/identity/repository";
import { enforceRateLimit } from "@/lib/security/rate-limit";

/**
 * Aggregated identity for every client (Web, Android, iOS):
 * profile + capabilities (athlete always; coach only with a live coach plan) + activeMode
 * + coach lifecycle + admin flag. Clients gate Coach UI on `coach.entitled` only; every
 * privileged API re-checks server-side.
 */
export async function GET(request: Request) {
  const limited = await enforceRateLimit(request, "identity");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  const { access } = auth;

  if (auth.demo) {
    return NextResponse.json({
      uid: auth.user.id,
      email: auth.user.email ?? null,
      displayName: "Demo",
      avatarUrl: null,
      role: auth.user.role,
      capabilities: access.capabilities,
      activeMode: access.activeMode,
      admin: access.admin,
      coach: access.coach,
      entitlements: access.entitlements,
      onboardingCompleted: true,
      onboardingStep: 0,
      demo: true
    });
  }

  if (!auth.accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const profileResult = await getIdentityProfile(auth.user.id, auth.accessToken);
  if (profileResult.error && profileResult.status !== 404) {
    return NextResponse.json(
      { error: profileResult.error },
      { status: profileResult.status }
    );
  }

  // Stale coach preference after expiry/cancellation → fall back to athlete server-side.
  if (auth.activeMode === "athlete") {
    const pref = profileResult.profile?.role;
    if (pref === "coach") await persistActiveMode(auth.user.id, auth.accessToken, "athlete");
  }
  const profile = profileResult.profile;

  return NextResponse.json({
    uid: auth.user.id,
    email: profile?.email ?? auth.user.email ?? null,
    displayName: profile?.displayName ?? null,
    avatarUrl: profile?.avatarUrl ?? null,
    role: auth.user.role,
    capabilities: access.capabilities,
    activeMode: access.activeMode,
    admin: access.admin,
    coach: access.coach,
    entitlements: access.entitlements,
    onboardingCompleted: profile?.onboardingCompleted ?? false,
    onboardingStep: profile?.onboardingStep ?? 0
  });
}
