"use client";

import { useEffect, useState } from "react";
import type { TodayTrainingResponse, TodayTrainingState } from "./today-training";

/** Fetches GET /api/v1/training/today once per mount. Never fabricates a session on failure. */
export function useTodayTraining(sport?: string | null): TodayTrainingState {
  const [state, setState] = useState<TodayTrainingState>({ status: "LOADING" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        setState({ status: "OFFLINE" });
        return;
      }
      try {
        const qs = sport ? `?sport=${encodeURIComponent(sport)}` : "";
        const res = await fetch(`/api/v1/training/today${qs}`, { credentials: "same-origin" });
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          setState({ status: "ERROR", reason: "unauthorized" });
          return;
        }
        if (!res.ok) {
          setState({ status: "UNAVAILABLE", reason: `http_${res.status}` });
          return;
        }
        const body = (await res.json()) as TodayTrainingResponse;
        if (cancelled) return;
        setState(body?.today?.session ? { status: "AVAILABLE", data: body } : { status: "MISSING" });
      } catch {
        if (!cancelled) setState({ status: "UNAVAILABLE", reason: "network" });
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [sport]);

  return state;
}
