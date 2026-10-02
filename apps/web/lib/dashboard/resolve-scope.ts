import { isDemoModeEnv } from "@/lib/auth/middleware-auth";
import { DEMO_ATHLETE_ID } from "@/lib/dashboard/seed";

export function isLocalDemo(): boolean {
  return isDemoModeEnv(process.env.NEXT_PUBLIC_DEMO_MODE);
}

export function resolveDashboardAthleteId(user: {
  athleteId?: string;
  id?: string;
} | null): string {
  if (user?.athleteId) return user.athleteId;
  if (isLocalDemo()) return DEMO_ATHLETE_ID;
  return user?.id ?? "";
}

export function resolveDashboardCoachId(user: { coachId?: string; id?: string } | null): string {
  if (user?.coachId) return user.coachId;
  if (isLocalDemo()) return "t-001";
  return user?.id ?? "";
}

/**
 * Which dashboard surface to render. The legacy desktop OS dashboard reads the seeded demo store,
 * so it is only allowed in LOCAL_DEMO; real athletes always get the intelligence hub on real
 * endpoints (Ascend), on every viewport. An active live session keeps its own surface.
 */
export function dashboardSurface({
  compact,
  sessionActive,
  localDemo
}: {
  compact: boolean;
  sessionActive: boolean;
  localDemo: boolean;
}): "intelligence-hub" | "live-session" | "demo-os" {
  if (sessionActive) return compact || !localDemo ? "live-session" : "demo-os";
  if (compact || !localDemo) return "intelligence-hub";
  return "demo-os";
}
