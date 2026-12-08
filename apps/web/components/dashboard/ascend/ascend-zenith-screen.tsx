"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Brain, Medal, Sparkle, Watch } from "@phosphor-icons/react";
import { ZenithRing } from "@/components/elite-os/zenith-ring";
import { ZenithSectionHeader } from "@/components/elite-os/zenith-section";
import type { MetricAvailability } from "@/components/elite-os/zenith-metric";
import { useLanguage, useT } from "@/lib/i18n-provider";
import { localizeEngineText } from "@/lib/i18n/engine-text";
import { ascendCopy, type AscendCopy } from "./ascend-copy";
import { dailyIntake, type IntakeLogEntry } from "@/lib/nutrition/daily-intake";
import { useTodayTraining } from "@/lib/train/use-today-training";
import { cn } from "@/lib/utils";

type Fetched<T> = { status: "LOADING" } | { status: "AVAILABLE"; data: T } | { status: "UNAVAILABLE" };

/** GET JSON once. Non-2xx, network or parse errors → UNAVAILABLE (never a guessed payload). */
function useJson<T>(url: string | null): Fetched<T> {
  const [state, setState] = useState<Fetched<T>>({ status: "LOADING" });
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    fetch(url, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as T;
      })
      .then((data) => {
        if (!cancelled) setState({ status: "AVAILABLE", data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "UNAVAILABLE" });
      });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return state;
}

type ReadinessPayload = {
  score: number | null;
  hrvMs?: number | null;
  sleepHours?: number | null;
  restingHrBpm?: number | null;
  source?: string;
};
type TargetsPayload = {
  targets?: { kcal: number | null; proteinG: number | null; carbohydrateG: number | null; fatG: number | null };
};
type LogsPayload = { logs?: IntakeLogEntry[] };
type ProgressionPayload = { progression?: { badges: string[]; streakDays: number; totalXp: number } };
type DevicesPayload = { devices?: Array<{ providerId: string; status: string; lastSyncAt?: string | null }> };

const LIVE_DEVICE = new Set(["CONNECTED", "SYNCED", "SYNCING"]);

function hm(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

function humanize(id: string) {
  const s = id.replace(/[_-]+/g, " ").trim().toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function Vital({
  label,
  value,
  unit,
  status,
  copy
}: {
  label: string;
  value: string | null;
  unit?: string;
  status: MetricAvailability;
  copy: AscendCopy;
}) {
  return (
    <div className="zenith-card min-w-0 px-2.5 py-3 text-center" data-zenith-metric={status}>
      <p className="truncate text-[10px] text-white/50">{label}</p>
      {status === "AVAILABLE" && value ? (
        <p className="mt-1 truncate font-display text-base font-bold tabular-nums text-white">
          {value}
          {unit ? <span className="ml-0.5 text-[10px] font-medium text-white/50">{unit}</span> : null}
        </p>
      ) : (
        <p className="mt-1.5 line-clamp-2 text-[9px] font-semibold uppercase leading-tight tracking-wide text-white/35">
          {status === "NOT_CONNECTED" ? copy.notConnected : status === "UNAVAILABLE" ? copy.unavailable : copy.noData}
        </p>
      )}
    </div>
  );
}

function MacroRow({ label, logged, target, tone }: { label: string; logged: number; target: number | null; tone: string }) {
  const pct = target && target > 0 ? Math.min(100, Math.round((logged / target) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-[11px]">
        <span className="text-white/60">{label}</span>
        <span className="tabular-nums text-white/80">
          {logged} / {target != null ? `${target}g` : "—"}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/10">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/**
 * Canva ASCEND · INTELLIGENCE — the athlete intelligence hub on real endpoints only:
 * readiness (/readiness), today's engine insight (/training/today), nutrition targets + diary,
 * progression badges (/ascend/progression) and device status. Every tile has an explicit
 * MISSING / UNAVAILABLE / NOT_CONNECTED state instead of a number it cannot back.
 */
export function AscendZenithScreen() {
  const t = useT();
  const { lang } = useLanguage();
  const copy = ascendCopy(lang);
  const readiness = useJson<ReadinessPayload>("/api/v1/readiness");
  const today = useTodayTraining();
  const sport = today.status === "AVAILABLE" ? today.data.today.sportId : null;
  const targets = useJson<TargetsPayload>(
    today.status === "LOADING" ? null : `/api/v1/nutrition/targets${sport ? `?sport=${encodeURIComponent(sport)}` : ""}`
  );
  const logs = useJson<LogsPayload>(`/api/v1/nutrition/log?date=${new Date().toISOString().slice(0, 10)}`);
  const progression = useJson<ProgressionPayload>("/api/v1/ascend/progression");
  const devices = useJson<DevicesPayload>("/api/v1/devices/status");

  const r = readiness.status === "AVAILABLE" ? readiness.data : null;
  const score = r?.score ?? null;
  const sleep = r?.sleepHours ?? null;
  const readinessStatus: MetricAvailability =
    readiness.status === "UNAVAILABLE" ? "UNAVAILABLE" : score != null ? "AVAILABLE" : "MISSING";

  const tg = targets.status === "AVAILABLE" ? targets.data.targets ?? null : null;
  const intake = logs.status === "AVAILABLE" ? dailyIntake(logs.data.logs) : null;
  const kcalTarget = tg?.kcal ?? null;

  const insight =
    today.status === "AVAILABLE"
      ? localizeEngineText(today.data.today.session.explanation?.why?.trim() || "", lang) || null
      : null;
  const confidence = today.status === "AVAILABLE" ? today.data.today.session.explanation?.confidence : null;

  const badges = progression.status === "AVAILABLE" ? progression.data.progression?.badges ?? [] : [];
  const liveDevices =
    devices.status === "AVAILABLE" ? (devices.data.devices ?? []).filter((d) => LIVE_DEVICE.has(d.status)) : [];

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pb-28 pt-3 lg:max-w-6xl lg:pb-10" data-zenith-screen="ascend" data-testid="ascend-desktop">
      {/* Canva 01 ASCEND · INTELLIGENCE header. */}
      <header className="flex items-start justify-between gap-3" data-testid="ascend_header">
        <div>
          <h1 className="font-display text-[1.375rem] font-bold uppercase leading-none tracking-[0.04em] text-white">
            {t("zenith", "ascendTitle")}
          </h1>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
            {t("zenith", "ascendSubtitle")}
          </p>
        </div>
        <Link
          href="/insights"
          aria-label={copy.openInsights}
          className="-mr-2 -mt-1 flex size-11 items-center justify-center rounded-full text-white/85 hover:text-eos-voltline"
        >
          <Sparkle size={22} weight="fill" aria-hidden />
        </Link>
      </header>

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6" data-testid="ascend-desktop-bento">
        <div className="space-y-4 lg:col-span-7" data-testid="ascend-desktop-primary">
          <section className="space-y-2" data-testid="ascend-glance">
            <ZenithSectionHeader label={t("zenith", "atAGlance")} />
            <div className="eos-surface-plate zn-glow-iris zn-rise grid grid-cols-4 gap-1 px-2 py-4">
              <ZenithRing
                label={t("zenith", "readiness")}
                fraction={score != null ? score / 100 : null}
                display={score != null ? String(score) : null}
                status={readinessStatus}
                tone="ringReadiness"
              />
              <ZenithRing label={t("zenith", "recovery")} fraction={null} status="NOT_CONNECTED" tone="ringRecovery" />
              <ZenithRing
                label={t("zenith", "sleep")}
                fraction={sleep != null ? Math.min(1, sleep / 8) : null}
                display={sleep != null ? hm(sleep) : null}
                status={sleep != null ? "AVAILABLE" : readiness.status === "UNAVAILABLE" ? "UNAVAILABLE" : "MISSING"}
                tone="ringSleep"
              />
              <ZenithRing label={t("zenith", "load")} fraction={null} status="MISSING" tone="ringLoad" />
            </div>
          </section>

          <section className="space-y-2" data-testid="ascend-insight">
            <ZenithSectionHeader label={t("zenith", "aiInsight")} />
            <div className="eos-surface-plate space-y-3 p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-eos-telemetry">
                  <Brain size={20} aria-hidden />
                </span>
                <p className="text-sm leading-relaxed text-white/85">
                  {today.status === "LOADING" ? "…" : insight ?? t("zenith", "insightEmpty")}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Link href="/train" className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-white/70 hover:text-eos-voltline">
                  {t("zenith", "viewRecommendation")}
                  <ArrowRight size={14} aria-hidden />
                </Link>
                {confidence ? (
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-white/40">
                    {copy.confidence(confidence)}
                  </span>
                ) : null}
              </div>
            </div>
          </section>

          <section className="space-y-2" data-testid="ascend-achievements">
            <ZenithSectionHeader
              label={t("zenith", "achievements")}
              action={{ label: t("zenith", "viewAll"), href: "/achievements" }}
            />
            {badges.length > 0 ? (
              <ul className="grid grid-cols-4 gap-2">
                {badges.slice(0, 4).map((b) => (
                  <li key={b} className="eos-surface-plate flex flex-col items-center gap-1.5 px-1.5 py-3 text-center">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-eos-voltline/30 to-eos-iris/30 text-eos-voltline">
                      <Medal size={20} aria-hidden />
                    </span>
                    <span className="line-clamp-2 text-[10px] leading-tight text-white/75">{humanize(b)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="eos-surface-plate p-4 text-sm text-white/55">
                {progression.status === "UNAVAILABLE" ? copy.progressionUnavailable : t("zenith", "achievementsEmpty")}
              </p>
            )}
          </section>
        </div>

        <div className="space-y-4 lg:col-span-5 lg:sticky lg:top-4" data-testid="ascend-desktop-tools">
          <section className="space-y-2" data-testid="ascend-nutrition">
            <ZenithSectionHeader
              label={t("zenith", "nutrition")}
              action={{ label: t("zenith", "viewNutrition"), href: "/nutrition" }}
            />
            <div className="eos-surface-plate flex items-center gap-4 p-4">
              <ZenithRing
                label={t("zenith", "nutrition")}
                fraction={intake && kcalTarget ? Math.min(1, intake.kcal / kcalTarget) : intake ? 0 : null}
                display={intake ? intake.kcal.toLocaleString() : null}
                sub={kcalTarget != null ? `/ ${kcalTarget.toLocaleString()} kcal` : "kcal"}
                status={intake ? "AVAILABLE" : logs.status === "LOADING" ? "MISSING" : "UNAVAILABLE"}
                tone="iris"
                size={104}
                hideLabel
              />
              <div className="min-w-0 flex-1 space-y-2.5">
                <MacroRow label={t("zenith", "protein")} logged={intake?.proteinG ?? 0} target={tg?.proteinG ?? null} tone="bg-eos-telemetry" />
                <MacroRow label={t("zenith", "carbs")} logged={intake?.carbohydrateG ?? 0} target={tg?.carbohydrateG ?? null} tone="bg-eos-iris" />
                <MacroRow label={t("zenith", "fat")} logged={intake?.fatG ?? 0} target={tg?.fatG ?? null} tone="bg-eos-recovery" />
                <p className="text-[10px] text-white/35">
                  {t("zenith", "logged")} · {t("zenith", "estimateTarget")}
                </p>
                <p className="text-[11px] text-white/45">{t("zenith", "nutritionSnapshotNote")}</p>
              </div>
            </div>
          </section>

          <section className="space-y-2" data-testid="ascend-devices">
            <ZenithSectionHeader
              label={t("zenith", "connectedDevices")}
              action={{ label: t("zenith", "manage"), href: "/settings/wearables" }}
            />
            <div className="eos-surface-plate flex items-center gap-3 p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/70">
                <Watch size={20} aria-hidden />
              </span>
              {liveDevices.length > 0 ? (
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {humanize(liveDevices[0]?.providerId ?? "")}
                  </p>
                  <p className="text-xs text-eos-performance">{humanize(liveDevices[0]?.status ?? "")}</p>
                </div>
              ) : (
                <p className="text-sm text-white/55">
                  {devices.status === "UNAVAILABLE" ? copy.devicesUnavailable : t("zenith", "noDevices")}
                </p>
              )}
            </div>
            <div className="grid grid-cols-4 gap-2">
              <Vital
                label={t("zenith", "hrv")}
                value={r?.hrvMs != null ? String(Math.round(r.hrvMs)) : null}
                unit="ms"
                status={r?.hrvMs != null ? "AVAILABLE" : liveDevices.length ? "MISSING" : "NOT_CONNECTED"}
                copy={copy}
              />
              <Vital
                label={t("zenith", "restingHr")}
                value={r?.restingHrBpm != null ? String(Math.round(r.restingHrBpm)) : null}
                unit="bpm"
                status={r?.restingHrBpm != null ? "AVAILABLE" : liveDevices.length ? "MISSING" : "NOT_CONNECTED"}
                copy={copy}
              />
              <Vital label={t("zenith", "spo2")} value={null} status="NOT_CONNECTED" copy={copy} />
              <Vital label={t("zenith", "skinTemp")} value={null} status="NOT_CONNECTED" copy={copy} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
