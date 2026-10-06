"use client";

import { useEffect } from "react";
import { useDashboardStore } from "@/lib/dashboard-store";
import { resolveTransport } from "@/lib/platform/realtime/resolve-transport";

/** Subscribe to real vitals. Never invent HRV outside explicit LOCAL_DEMO. */
export function useLiveHrvSync(athleteId: string, enabled = true) {
  const ingest = useDashboardStore((s) => s.ingestHrvReading);

  useEffect(() => {
    if (!enabled || !athleteId) return;

    const channel = `athlete:${athleteId}:vitals`;
    const transport = resolveTransport(channel);

    const unsub = transport.subscribe(channel, (msg) => {
      if (msg.kind === "vitals" && msg.athleteId === athleteId) {
        ingest(athleteId, msg.hrvMs);
      }
    });

    return () => {
      unsub();
    };
  }, [athleteId, enabled, ingest]);
}

