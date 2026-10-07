"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { AuthGate } from "@/components/auth-gate";
import { useAuthStore } from "@/lib/auth-store";
import {
  useDashboardStore,
  selectAthletesForCoach,
  selectCoachMetrics
} from "@/lib/dashboard-store";
import { getTrainerById } from "@/lib/dashboard/seed";
import { isLocalDemo, resolveDashboardCoachId } from "@/lib/dashboard/resolve-scope";
import { athleteAppEntryHref } from "@/lib/auth/app-entry-href";
import { BentoCard, EliteButton } from "@/components/elite-os";
import { useCoPilot } from "@/components/loops/ai-copilot/use-co-pilot";
import { evaluateRoster } from "@/lib/ai/rules";
import { useCoachBookingInbox } from "@/lib/hooks/use-coach-booking-inbox";
import { CoachOsDashboard } from "@/components/dashboard/os/coach-os-dashboard";
import { StitchCoachScreen } from "@/components/mobile/stitch-screens";
import { useStitchMobile } from "@/lib/hooks/use-media-query";
import { useRouter } from "next/navigation";

export default function CoachDashboardPage() {
  return (
    <AuthGate roles={["coach", "admin"]}>
      <CoachDashboardBody />
    </AuthGate>
  );
}

function CoachDashboardBody() {
  const user = useAuthStore((s) => s.user);
  const coachId = resolveDashboardCoachId(user);
  const router = useRouter();
  const resetDemo = useDashboardStore((s) => s.resetDemo);
  const [demoPanel, setDemoPanel] = useState(false);
  const evaluatedRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setDemoPanel(isLocalDemo() && window.location.search.includes("demo=1"));
  }, []);

  const metrics = useDashboardStore((s) => selectCoachMetrics(s, coachId));
  const athletes = useDashboardStore(
    useShallow((s) => selectAthletesForCoach(s, coachId))
  );
  const coach = getTrainerById(coachId);
  const stitchMobile = useStitchMobile();
  const amberCount = athletes.filter((a) => a.recoveryStatus === "amber").length;

  useCoPilot(coachId);
  useCoachBookingInbox(coachId);

  useEffect(() => {
    if (!isLocalDemo()) return;
    const today = new Date().toISOString().slice(0, 10);
    const key = `${coachId}:${today}`;
    if (evaluatedRef.current === key) return;
    evaluatedRef.current = key;

    const state = useDashboardStore.getState();
    const xs = selectAthletesForCoach(state, coachId);
    const snaps = xs.flatMap((a) => {
      if (a.hrv == null || a.healthStatus !== "AVAILABLE") return [];
      return [
        {
          id: a.id,
          name: a.name,
          hrvSeries: [a.hrv],
          sleepSeries: [] as number[],
          missedSessions: 0
        }
      ];
    });
    if (snaps.length === 0) return;
    evaluateRoster(snaps, coachId).forEach((alert) => {
      state.pushAIAlert(alert);
    });
  }, [coachId]);

  const demoSection =
    demoPanel ? (
      <BentoCard elevation="2" className="mb-6 space-y-3 border-eos-voltline/20">
        <p className="eos-label-caps text-eos-voltline">Voltline demo</p>
        <p className="text-sm text-ink-300">
          Open a second tab as Athlete to test BroadcastChannel loops.
        </p>
        <div className="flex flex-wrap gap-2">
          <EliteButton type="button" variant="ghost" onClick={() => resetDemo()}>
            Reset demo data
          </EliteButton>
          <EliteButton type="button" variant="secondary" onClick={() => router.push(athleteAppEntryHref())}>
            Athlete sign-in shortcut
          </EliteButton>
        </div>
      </BentoCard>
    ) : null;

  if (stitchMobile && !isLocalDemo()) {
    return (
      <div className="space-y-4">
        {demoSection}
        <StitchCoachScreen
          isCoach
          coachName={coach?.name ?? "Coach"}
          roster={athletes.slice(0, 5).map((a) => ({
            name: a.name,
            readinessLabel:
              a.healthStatus === "AVAILABLE" && a.readiness != null
                ? String(a.readiness)
                : "NOT_CONNECTED",
            ...(a.healthStatus === "AVAILABLE" && a.hrv != null ? { hrvMs: a.hrv } : {})
          }))}
          onSendCheckIn={() => router.push("/coach/inbox")}
        />
      </div>
    );
  }

  return (
        <CoachOsDashboard
          coachId={coachId}
          coachName={coach?.name ?? "Coach"}
          coachTitle={coach?.headline ?? "Verified specialist"}
          coachAvatar={coach?.avatar}
          netPayout={metrics.revenueMtd}
          attentionCount={amberCount}
          athleteCount={metrics.activeAthletes}
          sessionsWeek={metrics.sessionsWeek}
          retention={metrics.retention}
          demoSection={demoSection}
        />
  );
}
