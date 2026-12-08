"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { SessionsList } from "@/components/app/sessions-list";
import { SessionsTabPanel } from "@/components/mobile/athlete-tab-panels";
import { EliteAppPage } from "@/components/shell/elite";
import { useAuthStore } from "@/lib/auth-store";
import { resolveDashboardCoachId } from "@/lib/dashboard/resolve-scope";
import type { SessionSummary } from "@fitconnect/types";
import { useStitchMobile } from "@/lib/hooks/use-media-query";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CoachSessionsPage() {
  const user = useAuthStore((s) => s.user);
  const coachId = resolveDashboardCoachId(user);
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const stitchMobile = useStitchMobile();

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/v1/sessions?coachId=${encodeURIComponent(coachId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setSessions(data.sessions ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [coachId]);

  return (
    <AuthGate roles={["coach", "admin"]}>
      {stitchMobile ? (
        <SessionsTabPanel sessions={sessions} loading={loading} coachName="You" />
      ) : (
        <EliteAppPage eyebrow="Coach OS" title="Sessions">
          <div
            className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6"
            data-testid="coach-sessions-desktop"
          >
            <div className="space-y-4 lg:col-span-7" data-testid="coach-sessions-primary">
              <div className="eos-surface-plate p-4" data-glass="1" data-testid="coach-sessions-list-plate">
                <SessionsList sessions={sessions} loading={loading} />
              </div>
            </div>
            <aside
              className="eos-surface-plate space-y-3 p-4 lg:col-span-5 lg:sticky lg:top-4"
              data-testid="coach-sessions-aside"
              data-glass="1"
            >
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink-300">Bookings</h2>
              <p className="text-sm text-ink-100">
                Sessions come only from the bookings API. An empty list stays empty — no invented appointments.
              </p>
              <Link href="/coach/roster" className="inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline">
                Back to roster
              </Link>
            </aside>
          </div>
        </EliteAppPage>
      )}
    </AuthGate>
  );
}
