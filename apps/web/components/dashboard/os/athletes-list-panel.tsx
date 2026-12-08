"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  Minus,
  TrendingDown,
  TrendingUp
} from "lucide-react";
import { useDashboardStore, selectAthletesForCoach } from "@/lib/dashboard-store";
import { useShallow } from "zustand/react/shallow";

export function AthletesListPanel({ coachId }: { coachId: string }) {
  const athletes = useDashboardStore(
    useShallow((s) => selectAthletesForCoach(s, coachId).slice(0, 5))
  );

  const rows = athletes.map((a) => {
    const measured = a.healthStatus === "AVAILABLE" && a.readiness != null && a.hrv != null;
    return {
      id: a.id,
      name: a.name,
      sport: a.sports[0] ?? "Athlete",
      hrvLabel: measured ? `${a.hrv} ms` : "NOT_CONNECTED",
      readinessLabel: measured ? String(a.readiness) : "NOT_CONNECTED",
      measured,
      trend:
        a.recoveryStatus === "green"
          ? ("up" as const)
          : a.recoveryStatus === "red"
            ? ("down" as const)
            : ("stable" as const),
      avatar: a.avatar
    };
  });
  const measuredScores = athletes
    .filter((a) => a.healthStatus === "AVAILABLE" && a.readiness != null)
    .map((a) => a.readiness as number);
  const avg =
    measuredScores.length > 0
      ? String(Math.round(measuredScores.reduce((s, n) => s + n, 0) / measuredScores.length))
      : "NOT_CONNECTED";

  return (
    <div className="eos-surface-plate p-5" data-testid="coach-athletes-panel" data-glass="1">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-sm font-bold text-ink-100">Active Athletes</h3>
        <Button asChild variant="ghost" size="sm" className="h-7 gap-1 text-xs text-ink-500 hover:text-ink-300">
          <Link href="/coach/roster">
            View all <ChevronRight className="h-3 w-3" />
          </Link>
        </Button>
      </div>

      <div className="space-y-2">
        {rows.length === 0 ? (
          <p className="text-sm text-ink-400" data-testid="athletes-health-status">
            NOT_CONNECTED. No roster health data.
          </p>
        ) : null}
        {rows.map((a) => {
          const rColor = a.measured ? "text-lime-400" : "text-ink-400";
          const rBg = a.measured
            ? "bg-lime-500/10 border-lime-500/20"
            : "bg-ink-800/40 border-ink-700";
          const TIcon =
            a.trend === "up" ? TrendingUp : a.trend === "down" ? TrendingDown : Minus;
          const tColor =
            a.trend === "up"
              ? "text-lime-400"
              : a.trend === "down"
                ? "text-signal-500"
                : "text-ink-500";

          return (
            <div
              key={a.name}
              className="group relative z-20 flex flex-col gap-2 rounded-xl border border-ink-800/60 bg-ink-950/30 px-3 py-2.5 transition-all hover:border-ink-700 hover:bg-ink-950/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.avatar} alt="" className="h-9 w-9 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink-200">{a.name}</p>
                  <p className="text-[10px] text-ink-500">{a.sport}</p>
                </div>
                <div className="mr-1 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <TIcon className={`h-3 w-3 ${tColor}`} />
                    <span className="text-xs font-medium text-ink-300">{a.hrvLabel}</span>
                  </div>
                  <p className="text-[10px] text-ink-500">HRV</p>
                </div>
                <div
                  className={`grid h-9 w-11 shrink-0 place-items-center rounded-lg border ${rBg}`}
                >
                  <span className={`text-xs font-bold ${rColor}`}>{a.readinessLabel}</span>
                </div>
              </div>
              <Link
                href={`/coach/athletes/${a.id}`}
                role="button"
                prefetch={false}
                className="relative z-20 flex h-11 w-full items-center justify-center rounded-lg border border-ink-700 px-2 text-xs font-semibold text-ink-200 hover:border-ink-500"
              >
                Open {a.name}
              </Link>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-ink-800/60 pt-3 text-[10px] text-ink-500">
        <span>{rows.length} shown</span>
        <span>
          Readiness avg: <span className="font-semibold text-lime-400">{avg}</span>
        </span>
      </div>
    </div>
  );
}
