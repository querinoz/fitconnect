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
 * Which dashboard surface to render. The seeded OS is LOCAL_DEMO only, on every viewport,
 * because the demo live-session, booking and morning-handshake loops live there.
 * Real athletes always get the intelligence hub (Ascend). An active live session outside
 * the demo keeps its own surface.
 */
export function dashboardSurface({
  sessionActive,
  localDemo
}: {
  compact: boolean;
  sessionActive: boolean;
  localDemo: boolean;
}): "intelligence-hub" | "live-session" | "demo-os" {
  if (localDemo) return "demo-os";
  if (sessionActive) return "live-session";
  return "intelligence-hub";
}
