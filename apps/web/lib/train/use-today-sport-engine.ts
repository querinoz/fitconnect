"use client";

import { useEffect, useMemo, useState } from "react";
import { adaptTodaySession, type TodayTrainingCard } from "@/lib/sport-intelligence/adaptation-engine";
import { emptySportsIdentity } from "@/lib/sport-intelligence/sports-identity";
import {
  fetchSportsIdentity,
  loadSportsIdentityCache,
  persistSportsIdentity
} from "@/lib/sport-intelligence/identity-store";
import { listSports, type SportId } from "@/lib/sport-intelligence/sport-registry";
import { recommendSessionAdaptation } from "@/lib/sports-intelligence/adaptive-training";
import { computeTrainingLoad } from "@/lib/sports-intelligence/training-load";
import type { ReadinessView } from "./types";

export type FuelContext = { kcal: number | null; confidence: string; flags: string[] } | null;

/**
 * Single source for TRAIN's "today" state (selected sport → adapted session → adaptation proposal
 * → fuelling context). Shared by the Zenith cards and the detail panel so nothing is computed twice.
 */
export function useTodaySportEngine({
  readiness,
  userId,
  legacySportFilter
}: {
  readiness: ReadinessView;
  userId: string;
  legacySportFilter?: string;
}) {
  const [sportId, setSportId] = useState<SportId>("STRENGTH");
  const [identityLoaded, setIdentityLoaded] = useState(false);
  const [adaptationConfirmed, setAdaptationConfirmed] = useState(false);
  const [fuel, setFuel] = useState<FuelContext>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const stored = await fetchSportsIdentity(userId);
      if (cancelled) return;
      if (stored.primarySport) {
        setSportId(stored.primarySport);
      } else if (legacySportFilter && legacySportFilter !== "all") {
        const hit = listSports().find((s) => s.legacyTrainSports.includes(legacySportFilter));
        if (hit) setSportId(hit.id);
      }
      setIdentityLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [legacySportFilter, userId]);

  function selectSport(next: SportId) {
    setSportId(next);
    setAdaptationConfirmed(false);
    void persistSportsIdentity({
      ...loadSportsIdentityCache(userId),
      userId,
      primarySport: next
    });
  }

  const card: TodayTrainingCard = useMemo(() => {
    const profile = emptySportsIdentity(userId);
    profile.primarySport = sportId;
    return adaptTodaySession({ profile, readiness, recentPlanIds: [] });
  }, [userId, sportId, readiness]);

  const adaptation = useMemo(() => {
    const load = computeTrainingLoad([]);
    const label =
      card.trainingLoadLabel === "HIGH"
        ? ("HIGH" as const)
        : card.trainingLoadLabel === "LOW"
          ? ("LOW" as const)
          : card.trainingLoadLabel === "MODERATE"
            ? ("MODERATE" as const)
            : load.label;
    return recommendSessionAdaptation({
      trainingLoad: { ...load, label },
      readinessScore: card.readinessScore,
      readinessState:
        card.readinessState === "AVAILABLE"
          ? "HIGH"
          : card.readinessState === "MISSING" || card.readinessState === "NOT_CONNECTED"
            ? "NOT_AVAILABLE"
            : "LOW",
      availableMin: null,
      plannedDurationMin: card.session.durationMin
    });
  }, [card]);

  useEffect(() => {
    let cancelled = false;
    async function loadFuel() {
      try {
        const day =
          card.trainingLoadLabel === "HIGH" ? "hard" : card.trainingLoadLabel === "LOW" ? "easy" : "moderate";
        const res = await fetch(
          `/api/v1/nutrition/targets?sport=${encodeURIComponent(sportId)}&day=${day}&durationMin=${card.session.durationMin}&goal=PERFORMANCE`,
          { credentials: "include" }
        );
        if (!res.ok) {
          if (!cancelled) setFuel(null);
          return;
        }
        const body = (await res.json()) as {
          targets?: { kcal: number | null; confidence: string; safetyFlags?: Array<{ message: string }> };
        };
        if (!cancelled) {
          setFuel({
            kcal: body.targets?.kcal ?? null,
            confidence: body.targets?.confidence ?? "LOW",
            flags: (body.targets?.safetyFlags ?? []).map((f) => f.message)
          });
        }
      } catch {
        if (!cancelled) setFuel(null);
      }
    }
    void loadFuel();
    return () => {
      cancelled = true;
    };
  }, [sportId, card.session.durationMin, card.trainingLoadLabel]);

  return {
    sportId,
    selectSport,
    identityLoaded,
    card,
    adaptation,
    adaptationConfirmed,
    confirmAdaptation: () => setAdaptationConfirmed(true),
    fuel
  };
}

export type TodaySportEngineState = ReturnType<typeof useTodaySportEngine>;
