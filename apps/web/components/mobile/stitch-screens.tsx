"use client";

import Link from "next/link";
import {
  Activity,
  Check,
  HeartPulse,
  MessageCircle,
  Send,
  UserRound,
  UsersRound,
  Zap
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { SessionSummary, ThreadMessage } from "@fitconnect/types";
import { ProfileSettingsPanel } from "@/components/mobile/profile-settings-panel";
import { cn } from "@/lib/utils";
import {
  ChartShell,
  MetricTile,
  PremiumCard,
  SectionHeader
} from "@/components/ui-glass/premium-system";
import {
  StitchAiDirectiveCard,
  StitchAiFab,
  StitchHrvCard,
  StitchPrimeRing,
  StitchSleepCard,
  StitchStrainCard
} from "@/components/mobile/stitch-native-primitives";
import { useLocale } from "@/lib/i18n-provider";
import { expandMessageBody, messageSubject } from "@/lib/inbox/expand-message";

function stitchPrimeLabel(score: number): string {
  if (score >= 80) return "Primed";
  if (score >= 65) return "Ready";
  if (score >= 50) return "Moderate";
  return "Recover";
}

export function StitchScreenMotion({ children }: { children: React.ReactNode }) {
  return <div className="fc-stitch-screen-enter pb-2">{children}</div>;
}

export function StitchSectionHeader({
  title,
  kicker
}: {
  title: string;
  kicker: string;
}) {
  return <SectionHeader eyebrow={kicker} title={title} className="mb-1" />;
}

export function StitchLoadBars({ live }: { live: boolean }) {
  return (
    <div
      className="flex h-24 items-center justify-center rounded-xl border border-dashed border-ink-800"
      data-testid="stitch-load-bars"
      data-live={live ? "true" : "false"}
    >
      <p className="text-[11px] font-semibold uppercase tracking-widest text-ink-400">NOT_CONNECTED</p>
    </div>
  );
}

function StitchMetric({
  label,
  value,
  icon: Icon,
  compact = false
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-ink-800 bg-ink-950/60",
        compact ? "p-2.5" : "p-3"
      )}
    >
      <Icon className="h-4 w-4 text-brand-300" />
      <p className="mt-2 text-[10px] uppercase tracking-widest text-ink-500">{label}</p>
      <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-ink-50">{value}</p>
    </div>
  );
}

function StitchMessageCard({
  title,
  body,
  action,
  onAction,
  href
}: {
  title: string;
  body: string;
  action?: string;
  onAction?: () => void;
  href?: string;
}) {
  return (
    <PremiumCard className="p-4">
      <div className="flex gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-300">
          <MessageCircle className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink-50">{title}</p>
          <p className="mt-1 text-xs leading-5 text-ink-400">{body}</p>
          {action && onAction ? (
            <button
              type="button"
              onClick={onAction}
              className="mt-3 h-8 rounded-xl bg-grad-pulse px-3 text-xs font-semibold text-ink-950 transition hover:scale-[1.01]"
            >
              {action}
            </button>
          ) : null}
          {action && href ? (
            <Link
              href={href}
              className="mt-3 inline-flex h-8 items-center rounded-xl bg-grad-pulse px-3 text-xs font-semibold text-ink-950 transition hover:scale-[1.01]"
            >
              {action}
            </Link>
          ) : null}
        </div>
      </div>
    </PremiumCard>
  );
}

export type StitchTodayScreenProps = {
  isCoach?: boolean;
  readinessScore: number | null;
  hrvMs: number | null;
  baselineHrvMs?: number | null;
  amberAlerts?: number;
  streakDays: number;
  sleepHours: string | null;
  sleepEfficiency?: number | null;
  loadLabel?: string;
  sessionLive: boolean;
  planApproved: boolean;
  aiHint?: string;
  onStartSession: () => void;
  onApprovePlan?: () => void;
};

export function StitchTodayScreen({
  isCoach = false,
  readinessScore,
  hrvMs,
  baselineHrvMs = null,
  amberAlerts = 0,
  streakDays: _streakDays,
  sleepHours,
  sleepEfficiency = null,
  loadLabel: _loadLabel,
  sessionLive,
  planApproved,
  aiHint,
  onStartSession,
  onApprovePlan
}: StitchTodayScreenProps) {
  void _streakDays;
  void _loadLabel;
  const t = useLocale().mobileApp.today;
  const hrvDelta =
    hrvMs != null && baselineHrvMs != null && Number.isFinite(hrvMs) && Number.isFinite(baselineHrvMs)
      ? hrvMs - baselineHrvMs
      : null;
  const hrvSub = hrvDelta == null ? null : `${hrvDelta >= 0 ? "+" : ""}${hrvDelta}ms base`;
  const primeLabel = readinessScore == null ? "NOT_CONNECTED" : stitchPrimeLabel(readinessScore);
  const peakTitle =
    readinessScore == null
      ? "NOT_CONNECTED"
      : readinessScore >= 75
        ? "Peak Readiness"
        : readinessScore >= 50
          ? "Train Smart"
          : "Recovery Focus";
  const peakCopy =
    aiHint ??
    (readinessScore == null
      ? "Readiness, HRV and sleep are NOT_CONNECTED until a source returns them."
      : isCoach
        ? t.coachAiFlag
        : readinessScore >= 75
          ? "Optimal state for high-strain training today."
          : t.basedOnSignals);

  return (
    <StitchScreenMotion>
      <div className="flex flex-col gap-5 pb-24">
        <StitchPrimeRing score={readinessScore} label={primeLabel} sublabel={peakTitle} />
        <p className="-mt-2 text-center text-sm text-ink-400">{peakCopy}</p>

        <div className="grid grid-cols-2 gap-1">
          <StitchHrvCard label={t.hrv} value={isCoach ? amberAlerts || hrvMs : hrvMs} delta={hrvSub} />
          <StitchStrainCard label="Day Strain" value={null} />
          <StitchSleepCard
            label={t.sleep}
            duration={sleepHours ? sleepHours.replace("h", "h ").replace("m", "m") : null}
            efficiency={sleepEfficiency}
          />
        </div>

        <StitchAiDirectiveCard
          title="AI Coach Directive"
          body={
            planApproved
              ? t.planApproved
              : (aiHint ?? (isCoach ? t.coachAiFlag : t.athleteAiSuggest))
          }
          action={sessionLive ? t.returnToLive : t.startSession}
          onAction={onStartSession}
        />

        {!planApproved && onApprovePlan ? (
          <button
            type="button"
            onClick={onApprovePlan}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#c0f500]/30 bg-[#c0f500]/10 text-xs font-semibold text-[#c0f500] transition hover:scale-[1.01]"
          >
            <Check className="h-3 w-3" />
            {t.approveUpdate}
          </button>
        ) : null}
      </div>
      <StitchAiFab onClick={onStartSession} />
    </StitchScreenMotion>
  );
}

export type StitchSessionsScreenProps = {
  sessionLive: boolean;
  title?: string;
  meta?: string;
  timeLabel?: string;
  hr?: string;
  pace?: string;
  load?: string;
  loading?: boolean;
  empty?: boolean;
  /** Marketing device mock only — never use on authenticated product surfaces. */
  preview?: boolean;
  joinHref?: string;
  onStart: () => void;
  onEnd: () => void;
  /** Authenticated desktop shell. The phone preview stays a single column. */
  layout?: "stack" | "desktop";
};

export function StitchSessionsScreen({
  sessionLive,
  title,
  meta,
  timeLabel,
  hr,
  pace,
  load,
  loading,
  empty,
  preview = false,
  joinHref,
  onStart,
  onEnd,
  layout = "stack"
}: StitchSessionsScreenProps) {
  const s = useLocale().mobileApp.sessions;
  const workoutTitle = title ?? (preview ? s.workoutTitle : undefined);
  const workoutMeta = meta ?? (preview ? s.workoutMeta : undefined);
  const showEmpty = !preview && (empty || (!loading && !workoutTitle && !sessionLive));

  const wide = layout === "desktop";
  return (
    <StitchScreenMotion>
      <div
        className={wide ? "mx-auto w-full max-w-2xl space-y-3 px-4 pb-28 pt-3 lg:max-w-6xl lg:pb-10" : "space-y-3"}
        data-testid="sessions-desktop"
        data-layout={layout}
        data-zenith-screen={wide ? "sessions" : undefined}
      >
        <StitchSectionHeader title={s.title} kicker={sessionLive ? s.liveNow : s.nextUp} />
        <PremiumCard tone={sessionLive ? "brand" : "neutral"} className="p-4">
          {loading ? (
            <p className="text-sm text-ink-400">Loading sessions…</p>
          ) : showEmpty ? (
            <div className={wide ? "grid gap-4 lg:grid-cols-12 lg:items-center" : "space-y-3"}>
              <div className={wide ? "space-y-2 lg:col-span-7" : "space-y-2"}>
                <p className="font-display text-lg font-bold">{s.emptyTitle}</p>
                <p className="text-sm text-ink-400">{s.emptyBody}</p>
              </div>
              <div className={wide ? "flex flex-col gap-2 lg:col-span-5" : "flex flex-col gap-2"}>
                <Link
                  href="/train"
                  className="flex h-11 w-full items-center justify-center rounded-2xl bg-grad-pulse text-sm font-semibold text-ink-950"
                >
                  {s.startTrain}
                </Link>
                <Link
                  href="/settings/wearables"
                  className="flex h-11 w-full items-center justify-center rounded-2xl border border-brand-500/30 text-sm font-semibold text-brand-200"
                >
                  {s.connectDevice}
                </Link>
                <Link
                  href="/discover"
                  className="flex h-11 w-full items-center justify-center rounded-2xl border border-brand-500/30 text-sm font-semibold text-brand-200"
                >
                  {s.findCoach}
                </Link>
              </div>
            </div>
          ) : (
            <div className={wide ? "grid gap-4 lg:grid-cols-12 lg:items-start" : undefined}>
              <div className={cn("flex items-start justify-between gap-3", wide && "lg:col-span-7")}>
                <div>
                  <p className="font-display text-lg font-bold">{workoutTitle ?? s.waitingTelemetry}</p>
                  {workoutMeta ? <p className="mt-1 text-xs text-ink-400">{workoutMeta}</p> : null}
                </div>
                <span
                  className={cn(
                    "rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-widest",
                    sessionLive
                      ? "bg-accent-500/15 text-accent-300"
                      : "bg-brand-500/15 text-brand-300"
                  )}
                >
                  {sessionLive ? s.liveNow : (timeLabel ?? s.nextUp)}
                </span>
              </div>

              <div className={wide ? "lg:col-span-5" : undefined}>
              <div className={cn("grid grid-cols-3 gap-2", wide ? "" : "mt-5")}>
                <StitchMetric
                  label={s.hr}
                  value={sessionLive ? (hr ?? "—") : " -- "}
                  icon={HeartPulse}
                  compact
                />
                <StitchMetric
                  label={s.pace}
                  value={sessionLive ? (pace ?? "—") : " -- "}
                  icon={Activity}
                  compact
                />
                <StitchMetric
                  label={s.load}
                  value={sessionLive ? (load ?? "—") : " -- "}
                  icon={Zap}
                  compact
                />
              </div>

              {preview || sessionLive ? (
                <ChartShell title={s.chartTitle} subtitle={s.chartSubtitle}>
                  <StitchLoadBars live={sessionLive} />
                </ChartShell>
              ) : null}

              {joinHref && sessionLive ? (
                <Link
                  href={joinHref}
                  className="mt-4 flex h-10 w-full items-center justify-center rounded-2xl border border-brand-500/30 bg-brand-500/10 text-sm font-semibold text-brand-200"
                >
                  Join room
                </Link>
              ) : null}

              <button
                type="button"
                onClick={sessionLive ? onEnd : onStart}
                className={cn(
                  "mt-5 flex h-11 w-full items-center justify-center rounded-2xl font-semibold transition hover:scale-[1.01]",
                  sessionLive
                    ? "border border-coral-500/40 bg-coral-500/10 text-coral-500"
                    : "bg-grad-pulse text-ink-950 shadow-volt-glow"
                )}
              >
                {sessionLive ? s.endSession : s.startLive}
              </button>
              </div>
            </div>
          )}
        </PremiumCard>
      </div>
    </StitchScreenMotion>
  );
}

export type StitchRosterRow = {
  name: string;
  readinessLabel: string;
  hrvMs?: number | null;
};

export type StitchCoachScreenProps = {
  isCoach?: boolean;
  coachName?: string;
  coachHeadline?: string;
  coachAvatar?: string;
  hrvMs?: number | null;
  roster?: StitchRosterRow[];
  messageSent?: boolean;
  onSendCheckIn?: () => void;
  preview?: boolean;
};

export function StitchCoachScreen({
  isCoach = false,
  coachName = "Coach Diego",
  coachHeadline,
  coachAvatar,
  hrvMs,
  roster,
  messageSent,
  onSendCheckIn,
  preview = false
}: StitchCoachScreenProps) {
  const c = useLocale().mobileApp.coach;
  const title = isCoach ? c.rosterTitle : c.coachTitle;
  const rows: StitchRosterRow[] =
    roster ??
    (preview
      ? [
          {
            name: isCoach ? "Roster" : coachName,
            readinessLabel: coachHeadline ?? "NOT_CONNECTED"
          }
        ]
      : []);

  return (
    <StitchScreenMotion>
      <div className="space-y-3">
        <StitchSectionHeader
          title={title}
          kicker={isCoach ? c.activeAthletes : c.onlineNow}
        />
        <PremiumCard className="p-4">
          {rows.length === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-ink-300">{isCoach ? c.emptyRoster : c.emptyCoach}</p>
              <Link
                href={isCoach ? "/coach/roster" : "/discover"}
                className="inline-flex h-11 items-center justify-center rounded-2xl bg-grad-pulse px-4 text-sm font-semibold text-ink-950"
              >
                {isCoach ? c.rosterTitle : c.findCoach}
              </Link>
            </div>
          ) : (
          rows.map((row) => (
            <div
              key={row.name}
              className="flex items-center justify-between border-b border-glass-border py-3 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                {!isCoach && coachAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coachAvatar}
                    alt=""
                    className="h-10 w-10 rounded-2xl object-cover ring-1 ring-brand-500/20"
                  />
                ) : (
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-200">
                    {isCoach ? (
                      <UserRound className="h-5 w-5" />
                    ) : (
                      <UsersRound className="h-5 w-5" />
                    )}
                  </span>
                )}
                <div>
                  <p className="text-sm font-semibold text-ink-50">{row.name}</p>
                  <p className="text-xs text-ink-400">{row.readinessLabel}</p>
                </div>
              </div>
              <span className="text-xs tabular-nums text-accent-400">
                {typeof row.hrvMs === "number" && Number.isFinite(row.hrvMs)
                  ? `${row.hrvMs} ms`
                  : c.unavailableHrv}
              </span>
            </div>
          ))
          )}
        </PremiumCard>
        <button
          type="button"
          onClick={onSendCheckIn}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-brand-500/30 bg-brand-500/10 text-sm font-semibold text-brand-200 transition hover:scale-[1.01]"
        >
          <Send className="h-4 w-4" />
          {messageSent ? c.messageSent : c.sendCheckIn}
        </button>
      </div>
    </StitchScreenMotion>
  );
}

export type StitchInboxScreenProps = {
  messages?: ThreadMessage[];
  loading?: boolean;
  planApproved?: boolean;
  messageSent?: boolean;
  onApprovePlan?: () => void;
};

export function StitchInboxScreen({
  messages = [],
  loading,
  planApproved = false,
  messageSent = false,
  onApprovePlan,
  preview = false
}: StitchInboxScreenProps & { preview?: boolean }) {
  const i = useLocale().mobileApp.inbox;
  const hasMessages = messages.length > 0;

  return (
    <StitchScreenMotion>
      <div className="space-y-3">
        <StitchSectionHeader title={i.title} kicker={i.kicker} />
        {loading ? (
          <PremiumCard className="p-4">
            <p className="text-sm text-ink-400">Syncing inbox…</p>
          </PremiumCard>
        ) : hasMessages ? (
          messages.slice(0, 6).map((msg) => (
            <StitchMessageCard
              key={msg.id}
              title={messageSubject(msg)}
              body={expandMessageBody(msg)}
            />
          ))
        ) : preview ? (
          <>
            <StitchMessageCard
              title={i.planApprovedTitle}
              body={planApproved ? i.planApprovedBody : i.planPendingBody}
              action={!planApproved ? i.approve : undefined}
              onAction={onApprovePlan}
            />
            <StitchMessageCard
              title={i.checkInTitle}
              body={messageSent ? i.checkInSentBody : i.checkInPrompt}
            />
          </>
        ) : (
          <PremiumCard className="space-y-3 p-4">
            <p className="font-display text-lg font-bold">{i.emptyTitle}</p>
            <p className="text-sm text-ink-400">{i.emptyBody}</p>
          </PremiumCard>
        )}
      </div>
    </StitchScreenMotion>
  );
}

export type StitchProfileScreenProps = {
  name: string;
  subtitle?: string;
  streakDays: number;
  readinessScore: number | null;
  isCoach?: boolean;
  showSettings?: boolean;
  preview?: boolean;
  /** Real sport · city from the user's profile. Empty shows an empty state, never a sample. */
  identityLine?: string | null;
};

export function StitchProfileScreen({
  name,
  subtitle,
  identityLine,
  streakDays,
  readinessScore,
  isCoach = false,
  showSettings = true,
  preview = false
}: StitchProfileScreenProps) {
  const p = useLocale().mobileApp.profile;
  const scoreValue =
    readinessScore != null && Number.isFinite(readinessScore)
      ? String(readinessScore)
      : p.scoreUnavailable;
  // The sample role ("Hybrid athlete · Lisbon") is only for the marketing preview.
  const identity = preview
    ? isCoach
      ? p.coachRole
      : p.athleteRole
    : identityLine?.trim() || null;

  return (
    <StitchScreenMotion>
      <div className="space-y-3">
        <StitchSectionHeader
          title={p.title}
          kicker={isCoach ? p.coachKicker : p.athleteKicker}
        />
        <section className="overflow-hidden rounded-[20px] border border-white/10 bg-eos-mold" data-testid="profile_hero_media">
          <div
            className="h-36 bg-[linear-gradient(135deg,var(--eos-floor),color-mix(in_srgb,var(--eos-iris)_35%,var(--eos-floor)),color-mix(in_srgb,var(--eos-telemetry)_18%,transparent))]"
            data-testid="profile_banner"
          />
          <div className="-mt-12 flex flex-col items-center px-4 pb-4">
            <span
              className="grid size-24 place-items-center rounded-full border-4 border-eos-voltline bg-eos-mold text-eos-voltline"
              data-testid="profile_avatar"
            >
              <UserRound className="h-10 w-10" aria-hidden />
            </span>
            <p className="mt-3 font-display text-xl font-bold text-white">{name}</p>
            <p
              className={
                identity
                  ? "text-[11px] font-semibold uppercase tracking-[0.14em] text-eos-voltline"
                  : "text-xs text-white/60"
              }
              data-testid="profile_identity"
              data-empty={identity ? "false" : "true"}
            >
              {identity ?? p.identityEmpty}
            </p>
            {subtitle ? <p className="mt-1 text-center text-xs text-white/55">{subtitle}</p> : null}
          </div>
        </section>
        <div className="grid grid-cols-2 gap-3">
          <MetricTile label={p.streak} value={`${streakDays}d`} icon={Zap} tone="volt" />
          <MetricTile
            label={p.score}
            value={scoreValue}
            icon={Activity}
          />
        </div>
        {showSettings ? <ProfileSettingsPanel compact /> : null}
      </div>
    </StitchScreenMotion>
  );
}

/** Map API sessions to stitch session screen props. */
export function stitchSessionFromSummary(
  session: SessionSummary | undefined,
  coachName: string
) {
  if (!session) return undefined;
  return {
    title: session.type,
    meta: `45 min · coach ${coachName} · ${session.intensity}`,
    timeLabel: session.when,
    joinHref: session.mode === "Online" ? `/sessions/${session.id}/room` : undefined
  };
}
