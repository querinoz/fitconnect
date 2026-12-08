"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  BookOpen,
  Home,
  Settings,
  Users,
  Watch
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BentoCard } from "@/components/elite-os";
import { EliteButton } from "@/components/elite-os/elite-button";
import { LabelCaps } from "@/components/elite-os/typography";
import { VoltButton } from "@/components/ui-glass/volt-button";
import { DesktopSidebar } from "./desktop-sidebar";
import { ReadinessCardWithExplain } from "@/components/dashboard/readiness-explain-modal";
import { HrvChartFull } from "./hrv-chart-full";
import { SessionsPanel } from "./sessions-panel";
import { AiInsightsPanel } from "./ai-insights-panel";
import { IntegrationsHub } from "@/components/dashboard/integrations-hub";
import { GamificationPanel } from "@/components/gamification/gamification-panel";
import { ReadinessHeroSection } from "./readiness-hero-section";
import { TodaySportNutritionCard } from "./today-sport-nutrition-card";
import { LiveAthleteContextCard } from "./live-athlete-context-card";
import { MapWidget } from "./map-widget";
import { ActivityFeedLive } from "./activity-feed-live";
import {
  EliteBentoMotion,
  EliteBentoMotionItem
} from "@/components/dashboard/elite";
import { formatMsg, useLocale, useT } from "@/lib/i18n-provider";
import { useInEliteShell } from "@/lib/hooks/use-in-elite-shell";
import { useShellStore } from "@/lib/shell/shell-store";
import type { SessionSummary } from "@fitconnect/types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { NivisPanel } from "@/components/ui-glass/nivis-panel";
import { isLocalDemo } from "@/lib/dashboard/resolve-scope";
import { cn } from "@/lib/utils";
import type { InsightTelemetry } from "./ai-insights-panel";

type TodayPlanBlock = {
  day: string;
  title: string;
  detail: string;
  intensity?: string;
};

type AthleteOsDashboardProps = {
  name: string;
  sports: string[];
  readiness: number | null;
  hrv: number | null;
  baselineHrv: number | null;
  sleepHours: string | null;
  sessions: SessionSummary[];
  sessionsLoading?: boolean;
  coachName: string;
  goalTitle?: string;
  tier?: string;
  athleteId: string;
  liveSection?: ReactNode;
  todayPlan?: TodayPlanBlock;
  streakWeeks?: number;
  onBookSession?: () => void;
  telemetry?: InsightTelemetry;
  metricsReady?: boolean;
  onAcceptInsight?: (volumeMultiplier: number | null) => void;
};

function greetingKey(h = new Date().getHours()) {
  if (h < 5) return "greetingLateNight" as const;
  if (h < 12) return "greetingMorning" as const;
  if (h < 18) return "greetingAfternoon" as const;
  return "greetingEvening" as const;
}

export function AthleteOsDashboard({
  name,
  sports,
  readiness,
  hrv,
  baselineHrv,
  sleepHours,
  sessions,
  sessionsLoading,
  coachName,
  goalTitle,
  tier = "Free tier",
  athleteId,
  liveSection,
  todayPlan,
  streakWeeks = 0,
  onBookSession,
  telemetry,
  metricsReady = true,
  onAcceptInsight
}: AthleteOsDashboardProps) {
  const { dashboard, hub, insights } = useLocale();
  const t = useT();
  const setNotificationsOpen = useShellStore((s) => s.setNotificationsOpen);
  const os = dashboard.os;
  const inAppShell = useInEliteShell();
  const [collapsed, setCollapsed] = useState(false);
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const greeting = os[greetingKey()];

  const athleteNav: { icon: LucideIcon; label: string; href: string }[] = [
    { icon: Home, label: os.navOverview, href: "/dashboard" },
    { icon: Activity, label: os.navMyCoach, href: "/my-coach" },
    { icon: BookOpen, label: os.navPrograms, href: "/programs" },
    { icon: Users, label: os.navCommunity, href: "/community" },
    { icon: Settings, label: os.navSettings, href: "/profile" }
  ];

  return (
    <div className="fc-dashboard-os eos-athlete-cockpit flex min-h-0 min-w-0 w-full">
      {!inAppShell ? (
        <DesktopSidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          nav={athleteNav}
          profileSlot={
            <>
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-eos-carbon text-sm font-bold text-eos-on-surface-muted">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-eos-on-surface">{name}</p>
                  <p className="text-[10px] text-eos-on-surface-subtle">
                    {formatMsg(os.athleteRole, { tier })}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {sports.slice(0, 3).map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-eos-telemetry/20 bg-eos-telemetry-dim px-2 py-0.5 text-[9px] text-eos-telemetry"
                  >
                    {s.toLowerCase()}
                  </span>
                ))}
              </div>
            </>
          }
          footerSlot={
            <NivisPanel className="p-3">
              <p className="mb-1 text-xs font-bold text-eos-iris-soft">{os.upgradeTitle}</p>
              <p className="mb-2.5 text-[10px] text-eos-on-surface-subtle">{os.upgradeBody}</p>
              <VoltButton className="h-9 w-full rounded-lg text-xs">{os.upgradeCta}</VoltButton>
            </NivisPanel>
          }
        />
      ) : null}

      <div className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="fc-dashboard-inner mx-auto max-w-[88rem] p-4 sm:p-5 md:p-8">
          <EliteBentoMotion
            className={
              inAppShell
                ? "grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-10"
                : "grid grid-cols-1 gap-eos-bento md:grid-cols-12"
            }
            data-zenith-screen="ascend"
          >
            <EliteBentoMotionItem className={inAppShell ? "lg:col-span-12" : "md:col-span-12"}>
              <header className="mb-1 space-y-1">
                <h1 className="zenith-screen-title">Ascend</h1>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
                  Intelligence
                </p>
              </header>
            </EliteBentoMotionItem>
            <EliteBentoMotionItem
              id="dashboard-primary-panel"
              className={
                inAppShell
                  ? "eos-surface-plate min-w-0 p-5 lg:col-span-7 xl:col-span-8 xl:p-6"
                  : "md:col-span-12 xl:col-span-8"
              }
              data-testid="dashboard-primary-telemetry"
            >
              <ReadinessHeroSection
                name={name}
                greeting={greeting}
                readiness={readiness}
                hrv={hrv}
                baselineHrv={baselineHrv}
                sleepHours={sleepHours}
                sports={sports}
                coachName={coachName}
                streakWeeks={streakWeeks}
                todayPlan={todayPlan}
                metricsReady={metricsReady}
                actions={
                  <>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="gap-1.5 border-eos-outline text-xs text-eos-on-surface-muted hover:text-eos-on-surface"
                    >
                      <Link href="/settings/wearables">
                        <Watch className="h-3.5 w-3.5" /> {os.wearables}
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      aria-label={t("zenith", "notifications")}
                      data-testid="dashboard-open-notifications"
                      className="border-eos-outline text-xs text-eos-on-surface-muted hover:text-eos-on-surface"
                      onClick={() => setNotificationsOpen(true)}
                    >
                      <Bell className="h-3.5 w-3.5" />
                    </Button>
                    <EliteButton asChild variant="ghost" size="sm">
                      <Link href="/insights">{insights.openCta}</Link>
                    </EliteButton>
                    <EliteButton asChild size="sm">
                      <Link href="/discover">{os.findCoach}</Link>
                    </EliteButton>
                  </>
                }
              />
              {inAppShell ? (
                <div className="mt-8 space-y-6">
                  {metricsReady && readiness != null && hrv != null && baselineHrv != null && sleepHours ? (
                    <ReadinessCardWithExplain
                      readiness={readiness}
                      hrv={hrv}
                      baselineHrv={baselineHrv}
                      sleepHours={sleepHours}
                    />
                  ) : (
                    <p
                      data-testid="dashboard-primary-empty-trend"
                      className="text-sm text-white/55"
                    >
                      Trend panel stays empty until a real wearable source connects — no invented HRV or readiness.
                    </p>
                  )}
                  <AiInsightsPanel telemetry={telemetry} onAccept={onAcceptInsight} />
                </div>
              ) : null}
            </EliteBentoMotionItem>

            {!inAppShell ? (
            <EliteBentoMotionItem className="flex flex-col gap-eos-bento md:col-span-12 xl:col-span-4">
              {isLocalDemo() ? (
                <>
                  <BentoCard padding="md" label={dashboard.strava_sync.title}>
                    <p className="text-sm font-medium text-eos-on-surface">
                      {dashboard.strava_sync.synced} · {hub.strava_sync.label}
                    </p>
                  </BentoCard>
                  <BentoCard padding="md" label={dashboard.pr_tracker.title}>
                    <p className="eos-data-metric text-eos-voltline">
                      {formatMsg(dashboard.pr_tracker.streak, { weeks: streakWeeks })}
                    </p>
                  </BentoCard>
                </>
              ) : null}
              <AiInsightsPanel telemetry={telemetry} onAccept={onAcceptInsight} />
            </EliteBentoMotionItem>
            ) : (
            <EliteBentoMotionItem
              id="dashboard-desktop-tools"
              className="flex min-w-0 flex-col gap-6 lg:col-span-5 xl:col-span-4"
              data-testid="dashboard-secondary-column"
            >
              <div
                className="eos-surface-plate space-y-3 p-5"
                data-testid="dashboard-recovery-slot"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-eos-voltline">
                      Secondary · Recovery
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-white">Recovery</h2>
                  </div>
                  <span
                    data-testid="dashboard-recovery-status"
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
                      metricsReady && sleepHours != null
                        ? "bg-eos-voltline/15 text-eos-voltline"
                        : "bg-white/10 text-white/55"
                    )}
                  >
                    {metricsReady && sleepHours != null ? "Connected" : "NOT_CONNECTED"}
                  </span>
                </div>
                {metricsReady && sleepHours != null ? (
                  <p className="text-sm text-white/80">Sleep reported: {sleepHours}</p>
                ) : (
                  <p className="text-sm leading-relaxed text-white/55">
                    Recovery stays blank until Health Connect (or another adapter) provides sleep — no invented
                    scores.
                  </p>
                )}
                <Link
                  href="/recovery"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline hover:underline"
                >
                  Open Recovery
                </Link>
              </div>
              <div className="space-y-2">
                <p className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                  Secondary · Sessions
                </p>
                <SessionsPanel
                  sessions={sessions}
                  loading={sessionsLoading}
                  coachName={coachName}
                  onBookSession={onBookSession}
                />
              </div>
              {liveSection}
              <div className="hidden space-y-4 lg:block">
                <div className="eos-surface-plate space-y-2.5 p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">
                    Secondary · {os.quickActions}
                  </p>
                  <EliteButton asChild className="w-full" size="sm">
                    <Link href="/discover">{os.findSpecialist}</Link>
                  </EliteButton>
                  <EliteButton asChild variant="secondary" className="w-full" size="sm">
                    <Link href="/programs">{os.browsePrograms}</Link>
                  </EliteButton>
                  <EliteButton asChild variant="secondary" className="w-full" size="sm">
                    <Link href="/martial-arts">Martial Arts OS</Link>
                  </EliteButton>
                </div>
              </div>
            </EliteBentoMotionItem>
            )}

            <EliteBentoMotionItem className={inAppShell ? "lg:col-span-12" : "md:col-span-12"}>
              <TodaySportNutritionCard athleteId={athleteId} />
              <LiveAthleteContextCard />
            </EliteBentoMotionItem>

            {!inAppShell ? (
              <>
            <EliteBentoMotionItem id="map-widget" className="md:col-span-12 lg:col-span-6">
              <MapWidget />
            </EliteBentoMotionItem>
            <EliteBentoMotionItem className="md:col-span-12 lg:col-span-6">
              <ActivityFeedLive />
            </EliteBentoMotionItem>
              </>
            ) : (
              <EliteBentoMotionItem id="map-widget" className="hidden lg:col-span-12 lg:block">
                <MapWidget />
              </EliteBentoMotionItem>
            )}

            {!inAppShell ? (
            <EliteBentoMotionItem className="space-y-eos-bento md:col-span-12 xl:col-span-8">
              {metricsReady && readiness != null && hrv != null && baselineHrv != null && sleepHours ? (
                <ReadinessCardWithExplain
                  readiness={readiness}
                  hrv={hrv}
                  baselineHrv={baselineHrv}
                  sleepHours={sleepHours}
                />
              ) : null}
              {isLocalDemo() ? (
                <HrvChartFull />
              ) : null}
              <SessionsPanel
                sessions={sessions}
                loading={sessionsLoading}
                coachName={coachName}
                onBookSession={onBookSession}
              />
              {liveSection}
            </EliteBentoMotionItem>
            ) : null}

            {!inAppShell ? (
            <EliteBentoMotionItem
              id="dashboard-desktop-tools"
              className="space-y-eos-bento md:col-span-12 xl:col-span-4"
            >
              <GamificationPanel />
              <BentoCard padding="md" label={os.quickActions}>
                <div className="space-y-2.5">
                  <EliteButton asChild className="w-full" size="sm">
                    <Link href="/discover">{os.findSpecialist}</Link>
                  </EliteButton>
                  <EliteButton asChild variant="secondary" className="w-full" size="sm">
                    <Link href="/programs">{os.browsePrograms}</Link>
                  </EliteButton>
                  <EliteButton asChild variant="secondary" className="w-full" size="sm">
                    <Link href="/martial-arts">Martial Arts OS</Link>
                  </EliteButton>
                </div>
              </BentoCard>
              <BentoCard
                padding="md"
                label={os.profile}
                headerAction={
                  <Link
                    href="/profile"
                    className="text-xs text-eos-on-surface-subtle hover:text-eos-on-surface"
                  >
                    {os.edit}
                  </Link>
                }
              >
                <div className="space-y-2.5 text-sm">
                  {[
                    { k: os.sports, v: sports.join(", ") },
                    { k: os.goal90, v: goalTitle ?? "—" },
                    { k: os.wearable, v: hub.wearableSync },
                    { k: os.plan, v: tier }
                  ].map((item) => (
                    <div key={item.k} className="flex items-center justify-between gap-3">
                      <LabelCaps className="opacity-60">{item.k}</LabelCaps>
                      <span className="text-xs font-medium text-eos-on-surface-muted">
                        {item.v}
                      </span>
                    </div>
                  ))}
                </div>
              </BentoCard>
              <IntegrationsHub athleteId={athleteId} />
            </EliteBentoMotionItem>
            ) : null}
          </EliteBentoMotion>
        </div>
      </div>
    </div>
  );
}
