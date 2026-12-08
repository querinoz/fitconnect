"use client";

import Link from "next/link";
import { ChevronRight, Moon, PlayCircle, TrendingUp, Zap } from "lucide-react";
import { ReadinessRing } from "@/components/ui-glass/readiness-ring";
import { BentoCard } from "@/components/elite-os/bento-card";
import { LabelCaps } from "@/components/elite-os/typography";
import { VoltButton } from "@/components/ui-glass/volt-button";
import { formatMsg, useLocale } from "@/lib/i18n-provider";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type TodayPlanBlock = {
  day: string;
  title: string;
  detail: string;
  intensity?: string;
};

type ReadinessHeroSectionProps = {
  name: string;
  greeting: string;
  readiness: number | null;
  hrv: number | null;
  baselineHrv: number | null;
  sleepHours: string | null;
  sports: string[];
  coachName: string;
  streakWeeks?: number;
  todayPlan?: TodayPlanBlock;
  actions?: ReactNode;
  className?: string;
  metricsReady?: boolean;
};

export function ReadinessHeroSection({
  name,
  greeting,
  readiness,
  hrv,
  baselineHrv,
  sleepHours,
  sports,
  coachName,
  streakWeeks = 0,
  todayPlan,
  actions,
  className,
  metricsReady = true
}: ReadinessHeroSectionProps) {
  const { dashboard } = useLocale();
  const os = dashboard.os;
  const copy = dashboard.readiness_ring;
  const firstName = name.split(" ")[0] ?? name;
  const hrvDiff =
    hrv != null && baselineHrv != null ? hrv - baselineHrv : null;
  const band =
    !metricsReady || readiness == null
      ? "NOT_CONNECTED"
      : readiness >= 75
        ? dashboard.readinessGreen
        : readiness >= 50
          ? os.trainSmart
          : dashboard.sleepRecovery;

  return (
    <BentoCard
      elevation="glass"
      padding="lg"
      className={cn(
        "fc-readiness-hero relative mb-6 overflow-hidden lg:min-h-[min(42dvh,420px)]",
        className
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,rgba(200,255,0,0.12),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(57,255,20,0.08),transparent_70%)]"
      />

      <div className="relative flex min-w-0 flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-center lg:gap-10">
        {/* Ring column — ~40% on desktop */}
        <div className="flex min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
          <p className="text-xs text-ink-500">{greeting}</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink-50 sm:text-3xl">
            {formatMsg(os.titleSuffix, { name: firstName })}
          </h1>
          <p className="mt-2 max-w-sm text-sm text-ink-400">
            {metricsReady && hrvDiff != null
              ? formatMsg(hrvDiff >= 0 ? os.hrvTrendUp : os.hrvTrendDown, {
                  delta: Math.abs(hrvDiff)
                })
              : dashboard.wearableSyncHint}
          </p>

          <div className="relative mx-auto mt-6 grid size-[168px] place-items-center lg:mx-0">
            {metricsReady ? (
              <>
            <div
              aria-hidden
              className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,var(--eos-voltline),var(--eos-performance),var(--eos-voltline))] opacity-25 motion-safe:animate-spin [animation-duration:12s]"
            />
            <ReadinessRing
              percent={readiness ?? 0}
              label={copy.title}
              size={168}
              hero
              className="relative motion-safe:animate-[pulse_4s_ease-in-out_infinite] shadow-[0_0_60px_color-mix(in_srgb,var(--eos-voltline)_18%,transparent)]"
              data-testid="readiness-hero-ring"
            />
              </>
            ) : (
              <div
                className="grid size-[168px] place-items-center rounded-full border border-eos-outline bg-eos-floor/60 px-4 text-center"
                data-testid="readiness-hero-empty"
              >
                <p className="text-xs text-ink-400">{dashboard.wearableSyncHint}</p>
              </div>
            )}
          </div>

          <p className="mt-4 font-display text-lg font-bold text-volt-400">{band}</p>
          {sports.length > 0 ? (
            <div className="mt-3 flex flex-wrap justify-center gap-1.5 lg:justify-start">
              {sports.slice(0, 4).map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-brand-400/20 bg-brand-400/10 px-2.5 py-0.5 text-[10px] font-medium text-brand-300"
                >
                  {s.toLowerCase()}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Metrics + today plan — ~60% */}
        <div className="flex min-w-0 flex-col gap-5">
          {actions ? (
            <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>
          ) : null}

          <div className="grid min-w-0 gap-2">
            <MetricTile
              icon={TrendingUp}
              label={dashboard.hrvLabel}
              value={metricsReady && hrv != null ? `${hrv} ms` : "NOT_CONNECTED"}
              delta={
                metricsReady && hrvDiff != null
                  ? hrvDiff >= 0
                    ? `+${hrvDiff}`
                    : `${hrvDiff}`
                  : undefined
              }
              positive={(hrvDiff ?? 0) >= 0}
            />
            <MetricTile
              icon={Moon}
              label={dashboard.sleepRecovery}
              value={metricsReady && sleepHours ? sleepHours : "NOT_CONNECTED"}
            />
            <MetricTile
              icon={Zap}
              label={dashboard.pr_tracker.title}
              value={
                metricsReady
                  ? formatMsg(dashboard.pr_tracker.streak, { weeks: streakWeeks })
                  : "NOT_CONNECTED"
              }
            />
          </div>

          <div className="rounded-2xl border border-ink-800/80 bg-ink-950/50 p-4 sm:p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-ink-500">
              {dashboard.todayPlan.title}
            </p>
            {todayPlan ? (
              <>
                <p className="mt-2 text-xs font-semibold text-volt-400">{todayPlan.day}</p>
                <h2 className="mt-1 font-display text-xl font-bold text-ink-50 sm:text-2xl">
                  {todayPlan.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-400">{todayPlan.detail}</p>
                {todayPlan.intensity ? (
                  <p className="mt-2 text-xs text-ink-500">{todayPlan.intensity}</p>
                ) : null}
                <p className="mt-3 text-xs text-ink-500">
                  {formatMsg(dashboard.todayPlan.approvedBy, { coach: coachName })}
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-ink-500">{dashboard.todayPlan.noPlan}</p>
            )}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <VoltButton asChild className="flex-1 rounded-xl text-sm">
                <Link href="/train">
                  <PlayCircle className="mr-2 h-4 w-4" />
                  {dashboard.todayPlan.startSession}
                </Link>
              </VoltButton>
              <Link
                href="/settings/wearables"
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-ink-700 px-4 py-2.5 text-sm font-medium text-ink-300 transition hover:border-volt-500/40 hover:text-volt-400"
              >
                {copy.viewDetails}
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </BentoCard>
  );
}

function MetricTile({
  icon: Icon,
  label,
  value,
  delta,
  positive
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center justify-between gap-3 rounded-[var(--eos-radius-nested)] border border-eos-outline bg-eos-floor/40 px-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2 text-eos-on-surface-subtle">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
        <LabelCaps className="truncate opacity-80">{label}</LabelCaps>
      </div>
      <p
        className={cn(
          "shrink-0 text-eos-on-surface",
          /^\d/.test(value)
            ? "eos-data-metric text-lg leading-none"
            : "text-[11px] font-semibold uppercase leading-none tracking-wide"
        )}
      >
        {value}
      </p>
      {delta ? (
        <p
          className={cn(
            "mt-1 text-xs font-medium tabular-nums",
            positive ? "text-eos-voltline" : "text-eos-alert"
          )}
        >
          {delta} ms
        </p>
      ) : null}
    </div>
  );
}
