"use client";

import { useEffect, useRef } from "react";
import { useChannel } from "@/lib/realtime/use-channel";
import { isRealtimeMessage } from "@/lib/realtime/types";
import { applyMessage } from "@/lib/realtime/handlers";

/**
 * Applies realtime payloads from an athlete channel into the dashboard store (coach tab).
 * Skips messages already in the buffer when the observer mounts to avoid replaying history.
 */
export function useRelayAthleteRealtime(athleteId: string) {
  const ch = useChannel(`athlete:${athleteId}`);
  const consumed = useRef(0);
  const skipInitial = useRef(true);

  useEffect(() => {
    skipInitial.current = true;
    consumed.current = 0;
  }, [athleteId]);

  useEffect(() => {
    // Skip whatever is already buffered when this athlete view mounts.
    // New ticks after that still apply. Re-running this on every length
    // used to mark the newest tick as already consumed.
    if (skipInitial.current) {
      consumed.current = ch.messages.length;
      skipInitial.current = false;
      return;
    }
    while (consumed.current < ch.messages.length) {
      const m = ch.messages[consumed.current];
      consumed.current += 1;
      if (m && isRealtimeMessage(m)) applyMessage(m);
    }
  }, [athleteId, ch.messages]);
}
