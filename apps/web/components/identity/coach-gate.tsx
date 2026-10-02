"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LiquidLoader } from "@/components/ui-glass/liquid-loader";
import { fetchIdentityMe } from "@/lib/identity/client";

export type CoachGateState = "checking" | "allowed" | "denied";

/** Pure decision used by the gate (and its tests): server entitlement or server admin flag only. */
export function coachGateDecision(me: { admin?: boolean; coach?: { entitled?: boolean } | null } | null): CoachGateState {
  if (!me) return "denied";
  return me.admin === true || me.coach?.entitled === true ? "allowed" : "denied";
}

/**
 * Coach surfaces render only after the server confirms a live coach entitlement (or admin).
 * Local role state (store, storage, URL) is never enough — an Athlete opening /coach/* directly
 * is sent to Profile → Become a Coach. Every coach API also re-checks server-side.
 */
export function CoachGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<CoachGateState>("checking");

  useEffect(() => {
    let cancelled = false;
    void fetchIdentityMe()
      .then((me) => {
        if (cancelled) return;
        const next = coachGateDecision(me);
        setState(next);
        if (next === "denied") router.replace("/profile/coach");
      })
      .catch(() => {
        if (cancelled) return;
        setState("denied");
        router.replace("/profile/coach");
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (state !== "allowed") return <LiquidLoader fullscreen label="Checking Coach access" size="lg" />;
  return <>{children}</>;
}
