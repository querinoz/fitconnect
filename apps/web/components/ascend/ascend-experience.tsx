"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BentoCard } from "@/components/elite-os/bento-card";
import { TelemetryCard } from "@/components/telemetry/telemetry-card";
import { DailyMissions } from "@/components/gamification/gamification-panel";
import { listLocalHistory } from "@/lib/train/persistence";
import { getTrainPlan } from "@/lib/train/catalog";
import { formatTimer } from "@/lib/train/machine";
import { datumFromScore, type TelemetryDatum } from "@/lib/telemetry/states";

type ProgressionPayload = {
  source?: string;
  progression?: {
    totalXp: number;
    streakDays: number;
    badges: string[];
    level?: { level: number; rankLabel?: string };
  };
  error?: string;
};

async function loadReadinessDatum(): Promise<TelemetryDatum> {
  try {
    const res = await fetch("/api/v1/readiness", { credentials: "include" });
    if (res.status === 401) {
      return datumFromScore("Readiness", null, { unauthorized: true, source: "unauthorized" });
    }
    if (!res.ok) {
      return datumFromScore("Readiness", null, { source: "unavailable" });
    }
    const body = (await res.json()) as { score?: number | null; source?: string };
    return datumFromScore("Readiness", body.score, { source: body.source });
  } catch {
    return datumFromScore("Readiness", null, { offline: true });
  }
}

export function AscendExperience() {
  const [payload, setPayload] = useState<ProgressionPayload | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [readiness, setReadiness] = useState<TelemetryDatum>(() => ({
    ...datumFromScore("Readiness", null),
    state: "loading",
    detail: "Loading readiness…"
  }));
  const history = typeof window === "undefined" ? [] : listLocalHistory();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setReadiness({ ...datumFromScore("Readiness", null), state: "loading" });
      try {
        const [progRes, readinessDatum] = await Promise.all([
          fetch("/api/v1/ascend/progression", { credentials: "include" }),
          loadReadinessDatum()
        ]);
        if (!cancelled) setReadiness(readinessDatum);
        if (progRes.status === 503) {
          if (!cancelled) setStatus("unavailable");
          return;
        }
        if (!progRes.ok) {
          if (!cancelled) setStatus("unavailable");
          return;
        }
        const body = (await progRes.json()) as ProgressionPayload;
        if (!cancelled) {
          setPayload(body);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setStatus("unavailable");
          setReadiness(datumFromScore("Readiness", null, { offline: true }));
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const xp = typeof payload?.progression?.totalXp === "number" ? payload.progression.totalXp : null;
  const level = typeof payload?.progression?.level?.level === "number" ? payload.progression.level.level : null;
  const streak = typeof payload?.progression?.streakDays === "number" ? payload.progression.streakDays : null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 pb-28 pt-3 lg:max-w-6xl lg:pb-10" data-testid="ascend-experience" data-zenith-screen="achievements">
      <header className="space-y-2">
        <p className="eos-label-caps text-eos-voltline">ASCEND</p>
        <h1 className="eos-headline text-4xl italic">Progress you actually earned.</h1>
        <p className="text-sm text-eos-on-surface-muted">
          XP comes from completed TRAIN sessions and missions that persist. Decorative scores are not shown.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
      <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7" data-testid="ascend-telemetry-strip">
        <TelemetryCard datum={readiness} href="/settings/wearables" data-testid="ascend-readiness" />
        <TelemetryCard
          datum={{
            state: status === "loading" ? "loading" : status === "ready" && xp !== null ? "ready" : "unavailable",
            value: status === "ready" ? xp : null,
            label: "Ascend XP",
            unit: "XP",
            source: payload?.source,
            detail:
              status === "unavailable"
                ? "Cloud Ascend is not configured. Device TRAIN history below is still yours."
                : undefined
          }}
          data-testid="ascend-xp"
        />
      </div>

      <div className="lg:col-span-5">
      <BentoCard label="PROGRESSION" elevation="2">
        {status === "loading" ? (
          <p role="status" aria-live="polite">
            Loading progression…
          </p>
        ) : null}
        {status === "unavailable" ? (
          <div className="space-y-2">
            <p className="eos-headline text-3xl">DATA UNAVAILABLE</p>
            <p className="text-sm text-eos-on-surface-muted">
              Cloud Ascend is not configured. Device TRAIN history below is still yours.
            </p>
          </div>
        ) : null}
        {status === "ready" && xp === null ? (
          <div className="space-y-2">
            <p className="eos-headline text-3xl">DATA UNAVAILABLE</p>
            <p className="text-sm text-eos-on-surface-muted">Progression did not include a measured XP value.</p>
          </div>
        ) : null}
        {status === "ready" && xp !== null ? (
          <div className="space-y-3">
            <p className="eos-headline text-5xl text-eos-voltline">{xp} XP</p>
            <p className="text-sm">
              {level === null ? "Level unavailable" : `Level ${level}`}
              {payload?.progression?.level?.rankLabel ? ` · ${payload.progression.level.rankLabel}` : ""}
              {streak === null ? "" : ` · ${streak}d streak`}
            </p>
            <p className="text-xs uppercase tracking-wider text-eos-on-surface-muted">
              Source: {payload?.source ?? "unknown"}
            </p>
          </div>
        ) : null}
      </BentoCard>
      </div>

      <div className="lg:col-span-7">
      <BentoCard label="TRAIN ON THIS DEVICE">
        {history.length === 0 ? (
          <p className="text-sm text-eos-on-surface-muted">
            No completed sessions on this device yet.{" "}
            <Link className="text-eos-telemetry underline-offset-4 hover:underline" href="/train">
              Open TRAIN
            </Link>
          </p>
        ) : (
          <ul className="space-y-2">
            {history.slice(0, 8).map((h) => {
              const plan = getTrainPlan(h.planId);
              return (
                <li
                  key={h.sessionId}
                  className="flex items-center justify-between gap-3 border-b border-eos-outline/60 py-2 text-sm last:border-0"
                >
                  <span>{plan?.title ?? h.planId}</span>
                  <span className="tabular-nums text-eos-on-surface-muted">
                    {formatTimer(Math.round(h.durationMs / 1000))}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </BentoCard>
      </div>

      <div className="space-y-2 lg:col-span-5">
        <p className="text-xs uppercase tracking-wider text-eos-on-surface-muted">
          Local missions — they write to Ascend when the API is available. Completing them does not invent recovery.
        </p>
        <DailyMissions />
      </div>
      </div>
    </div>
  );
}
