"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AuthGate } from "@/components/auth-gate";
import { RosterList } from "@/components/app/roster-list";
import { CoachTabPanel } from "@/components/mobile/athlete-tab-panels";
import { EliteAppPage } from "@/components/shell/elite";
import { useAuthStore } from "@/lib/auth-store";
import { resolveDashboardCoachId } from "@/lib/dashboard/resolve-scope";
import type { DashboardAthlete } from "@/lib/dashboard/types";
import { useStitchMobile } from "@/lib/hooks/use-media-query";
import { useLocale } from "@/lib/i18n-provider";

export default function CoachRosterPage() {
  const user = useAuthStore((s) => s.user);
  const coachId = user?.coachId ?? resolveDashboardCoachId(user);
  const [roster, setRoster] = useState<DashboardAthlete[]>([]);
  const [loading, setLoading] = useState(true);
  const stitchMobile = useStitchMobile();
  const c = useLocale().mobileApp.coach;

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/v1/coaches/roster?coachId=${encodeURIComponent(coachId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setRoster(data.roster ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [coachId]);

  const stitchRoster = useMemo(
    () =>
      roster.map((a) => ({
        name: a.name,
        readinessLabel:
          a.healthStatus === "AVAILABLE" && a.readiness != null ? String(a.readiness) : "NOT_CONNECTED",
        ...(a.healthStatus === "AVAILABLE" && a.hrv != null ? { hrvMs: a.hrv } : {})
      })),
    [roster, c.amberReadiness, c.greenReadiness]
  );

  return (
    <AuthGate roles={["coach", "admin"]}>
      {stitchMobile ? (
        <CoachTabPanel isCoach coachName="Roster" roster={stitchRoster} />
      ) : (
        <EliteAppPage eyebrow="Coach OS" title="Your athletes">
          <div
            className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
            data-testid="coach-roster-desktop"
          >
            <div className="space-y-4 lg:col-span-7" data-testid="coach-roster-primary">
              <div className="eos-surface-plate p-4" data-glass="1" data-testid="coach-roster-list-plate">
                <RosterList roster={roster} loading={loading} />
              </div>
            </div>
            <aside
              className="eos-surface-plate space-y-3 p-4 lg:col-span-5 lg:sticky lg:top-4"
              data-testid="coach-roster-aside"
              data-glass="1"
            >
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink-300">Roster</h2>
              <p className="text-sm text-ink-100">
                Only athletes returned by the roster API appear here. Empty means empty — no invented athletes or HR.
              </p>
              <p className="text-xs text-ink-400">{loading ? "Loading…" : `${roster.length} athlete(s)`}</p>
              <Link href="/coach/sessions" className="inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline">
                Open sessions
              </Link>
            </aside>
          </div>
        </EliteAppPage>
      )}
    </AuthGate>
  );
}
