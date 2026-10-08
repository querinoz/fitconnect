"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Barbell,
  Bicycle,
  CaretDown,
  Clock,
  DotsThree,
  Mountains,
  PersonSimpleRun,
  Play,
  Shuffle,
  Stack,
  Sword,
  Volleyball,
  Waves,
  type Icon as PhosphorIcon
} from "@phosphor-icons/react";
import { ZenithRing } from "@/components/elite-os/zenith-ring";
import { ZenithSectionHeader } from "@/components/elite-os/zenith-section";
import { ZenithSpotCard } from "@/components/map/zenith-spot-card";
import { dict, type Lang } from "@/lib/i18n";
import { useLanguage, useT } from "@/lib/i18n-provider";
import { trainCopy } from "./train-copy";
import { getSport, listSportGroups, type SportId } from "@/lib/sport-intelligence/sport-registry";
import type { SpotSummary } from "@/lib/spots/types";
import type { TodaySportEngineState } from "@/lib/train/use-today-sport-engine";
import type { ReadinessView } from "@/lib/train/types";
import type { WeekActivity } from "@/lib/train/week-activity";
import { cn } from "@/lib/utils";

const GROUP_ICON: Record<string, PhosphorIcon> = {
  STRENGTH: Barbell,
  ENDURANCE: PersonSimpleRun,
  TEAM: Volleyball,
  RACKET: Volleyball,
  COMBAT: Sword,
  HYBRID: Shuffle,
  OUTDOOR: Mountains
};

const SPORT_ICON: Partial<Record<SportId, PhosphorIcon>> = {
  CYCLING: Bicycle,
  MOUNTAIN_BIKING: Bicycle,
  SWIMMING: Waves,
  ROWING: Waves
};

export function sportIcon(sportId: SportId): PhosphorIcon {
  if (SPORT_ICON[sportId]) return SPORT_ICON[sportId] as PhosphorIcon;
  const group = listSportGroups().find((g) => g.sports.some((s) => s.id === sportId));
  return (group && GROUP_ICON[group.id]) || Barbell;
}

/** Localized sport name (spotSport covers every registry id), registry label as fallback. */
export function sportLabel(sportId: SportId, lang: Lang = "en") {
  const local = (dict[lang]?.spotSport as Record<string, string> | undefined)?.[sportId];
  if (local) return local;
  try {
    return getSport(sportId).label;
  } catch {
    return sportId;
  }
}

/** Canva: SELECTED SPORT · Trail Run ⌄ · [Change sport] */
export function TrainSelectedSport({ sportId, onChange }: { sportId: SportId; onChange: () => void }) {
  const t = useT();
  const { lang } = useLanguage();
  const Icon = sportIcon(sportId);
  return (
    <section className="flex items-center gap-3" data-testid="train-selected-sport">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full border-2 border-eos-voltline text-eos-voltline">
        <Icon size={24} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="zenith-section-label">{t("zenith", "selectedSport")}</p>
        <button
          type="button"
          onClick={onChange}
          className="inline-flex min-h-9 max-w-full items-center gap-1 text-left text-xl font-bold text-white"
          aria-haspopup="dialog"
        >
          <span className="truncate">{sportLabel(sportId, lang)}</span>
          <CaretDown size={18} className="shrink-0 text-white/60" aria-hidden />
        </button>
      </div>
      <button type="button" onClick={onChange} className="zenith-chip shrink-0" aria-haspopup="dialog">
        {t("zenith", "changeSport")}
      </button>
    </section>
  );
}

/** Canva: TODAY'S WORKOUT card — real composed session, block profile, Start + more. */
export function TrainTodayWorkout({
  engine,
  onStart,
  detailsOpen,
  onToggleDetails
}: {
  engine: TodaySportEngineState;
  onStart: (planId: string) => void;
  detailsOpen: boolean;
  onToggleDetails: () => void;
}) {
  const t = useT();
  const { lang } = useLanguage();
  const copy = trainCopy(lang);
  const { session } = engine.card;
  const title = session.explanation?.what?.trim() || session.title;
  const durations = session.blocks.map((b) => (typeof b.durationMin === "number" ? b.durationMin : 0));
  const max = Math.max(0, ...durations);
  const lines = session.blocks
    .filter((b) => b.kind !== "WARMUP" && b.kind !== "COOLDOWN")
    .slice(0, 2)
    .map((b) => `${copy.blockKind[b.kind] ?? b.title}${b.durationMin ? ` · ${b.durationMin} min` : ""}`);
  const badge = copy.intensity[session.plannedIntensity as keyof typeof copy.intensity];

  return (
    <section className="zenith-card space-y-3 p-4" data-testid="today-sport-engine" data-zenith-card="todays-workout">
      <ZenithSectionHeader label={t("zenith", "todaysWorkout")} as="h2" />
      <div className="flex items-start gap-2">
        <h3 className="min-w-0 truncate text-xl font-bold text-white">{title}</h3>
        {badge ? (
          <span className="mt-1 shrink-0 rounded-full bg-eos-iris/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-eos-iris-soft">
            {badge}
          </span>
        ) : null}
      </div>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/55">
        <span className="inline-flex items-center gap-1">
          <Clock size={14} aria-hidden />
          {session.durationMin} min
        </span>
        <span className="inline-flex items-center gap-1">
          <Stack size={14} aria-hidden />
          {copy.blocks(session.blocks.length)}
        </span>
        <span>{engine.card.adapted ? copy.adapted : copy.catalogSession}</span>
      </p>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-0.5 text-xs text-white/60">
          {lines.map((line) => (
            <p key={line} className="truncate">
              {line}
            </p>
          ))}
        </div>
        {max > 0 ? (
          <div className="flex h-14 shrink-0 items-end gap-[3px]" aria-hidden data-testid="train-today-profile">
            {durations.slice(0, 14).map((d, i) => (
              <span
                key={i}
                className="w-[6px] rounded-sm bg-gradient-to-t from-eos-iris/40 to-eos-iris"
                style={{ height: `${Math.max(12, Math.round((d / max) * 100))}%` }}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="zenith-btn-primary flex-1 gap-2"
          disabled={!session.legacyPlanId}
          onClick={() => {
            if (session.legacyPlanId) onStart(session.legacyPlanId);
          }}
          data-testid="train-today-start"
        >
          <Play size={16} weight="fill" aria-hidden />
          {t("zenith", "startWorkout")}
        </button>
        <button
          type="button"
          onClick={onToggleDetails}
          aria-expanded={detailsOpen}
          aria-controls="train-today-details"
          aria-label={t("zenith", "sessionOptions")}
          className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/80"
        >
          <DotsThree size={22} weight="bold" aria-hidden />
        </button>
      </div>
    </section>
  );
}

/** Canva: READINESS (ring) + RECOVERY cards. Never invents a score. */
export function TrainReadinessRecovery({ readiness }: { readiness: ReadinessView }) {
  const t = useT();
  const { lang } = useLanguage();
  const copy = trainCopy(lang);
  const pending = readiness.source === "pending";
  const available = readiness.available && readiness.score != null;
  const band = readiness.band ? (copy.band[readiness.band] ?? readiness.band) : null;

  return (
    <div className="grid grid-cols-2 gap-3">
      <Link href="/dashboard" className="zenith-card flex flex-col gap-2 p-4" data-testid="train-readiness-card">
        <p className="zenith-section-label">{t("zenith", "readiness")}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <ZenithRing
            label={t("zenith", "readiness")}
            fraction={available ? (readiness.score as number) / 100 : null}
            display={available ? String(readiness.score) : null}
            sub="/100"
            status={available ? "AVAILABLE" : pending ? "MISSING" : "UNAVAILABLE"}
            tone="voltline"
            size={88}
            hideLabel
          />
          <p className="text-[11px] font-semibold leading-tight text-white/85">
            {available ? band : pending ? "…" : copy.noData}
          </p>
        </div>
        <ArrowRight size={16} className="ml-auto text-white/40" aria-hidden />
      </Link>

      <Link href="/settings/wearables" className="zenith-card flex flex-col gap-2 p-4" data-testid="train-recovery-card">
        <p className="zenith-section-label">{t("zenith", "recovery")}</p>
        <p className="font-display text-3xl font-bold text-white/30" aria-hidden>
          —
        </p>
        <p className="text-xs font-semibold uppercase tracking-wide text-white/50">{copy.notConnected}</p>
        <p className="text-xs text-white/45">{t("zenith", "connectSource")}</p>
        <ArrowRight size={16} className="ml-auto text-white/40" aria-hidden />
      </Link>
    </div>
  );
}


/** Canva: PROGRESS · This week · N workouts · M–S bars (real completions only). */
export function TrainWeekProgress({ week, sourceLabel }: { week: WeekActivity; sourceLabel?: string }) {
  const t = useT();
  const { lang } = useLanguage();
  const copy = trainCopy(lang);
  const peak = Math.max(1, ...week.days);
  return (
    <section className="zenith-card flex items-end justify-between gap-4 p-4" data-testid="train-week-progress">
      <div className="space-y-1">
        <p className="zenith-section-label">{t("zenith", "progress")}</p>
        <p className="text-lg font-semibold text-white">{t("zenith", "thisWeek")}</p>
        <p className="text-sm text-white/60">
          <span className="font-semibold tabular-nums text-white">{week.total}</span> {t("zenith", "workouts")}
        </p>
        <p className="text-[10px] text-white/35">{sourceLabel ?? copy.weekSource}</p>
      </div>
      <ol className="flex items-end gap-2" aria-label={`${week.total} ${t("zenith", "workouts")}`}>
        {week.days.map((count, i) => (
          <li key={i} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "w-3 rounded-sm",
                count > 0
                  ? i === week.todayIndex
                    ? "bg-eos-telemetry"
                    : "bg-eos-iris"
                  : "border border-dashed border-white/20"
              )}
              style={{ height: count > 0 ? `${Math.round(18 + (count / peak) * 30)}px` : "18px" }}
              aria-hidden
            />
            <span className={cn("text-[10px]", i === week.todayIndex ? "text-white" : "text-white/40")}>
              {copy.dayLetters[i]}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

type SpotState =
  | { status: "LOADING" }
  | { status: "AVAILABLE"; spot: SpotSummary }
  | { status: "EMPTY" }
  | { status: "UNAVAILABLE" };

/** Canva: BEST SPOT TODAY — first real spot for the selected sport; else an honest pointer to the map. */
export function TrainBestSpot({ sportId }: { sportId: SportId }) {
  const t = useT();
  const { lang } = useLanguage();
  const copy = trainCopy(lang);
  const [state, setState] = useState<SpotState>({ status: "LOADING" });

  useEffect(() => {
    const ac = new AbortController();
    setState({ status: "LOADING" });
    fetch(`/api/v1/spots?sport=${encodeURIComponent(sportId)}&limit=1`, { signal: ac.signal, credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<{ spots?: SpotSummary[]; source?: string }>;
      })
      .then((data) => {
        if (data.source === "unavailable") return setState({ status: "UNAVAILABLE" });
        const spot = data.spots?.[0];
        setState(spot ? { status: "AVAILABLE", spot } : { status: "EMPTY" });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ status: "UNAVAILABLE" });
      });
    return () => ac.abort();
  }, [sportId]);

  return (
    <section className="zenith-card space-y-3 p-4" data-testid="train-best-spot" data-state={state.status}>
      <ZenithSectionHeader label={t("zenith", "bestSpotToday")} as="h2" />
      {state.status === "AVAILABLE" ? (
        <Link href="/map" className="block">
          <ZenithSpotCard spot={state.spot} compact />
        </Link>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-white/55">
            {state.status === "LOADING"
              ? copy.lookingForSpots
              : state.status === "UNAVAILABLE"
                ? copy.spotsUnavailable
                : copy.noSpots(sportLabel(sportId, lang))}
          </p>
          <Link href="/map" className="zenith-chip shrink-0">
            {t("zenith", "exploreMap")}
          </Link>
        </div>
      )}
    </section>
  );
}
