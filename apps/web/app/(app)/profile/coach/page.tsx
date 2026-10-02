"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, BarChart3, CheckCircle2, CreditCard, Dumbbell, ShieldCheck, Users } from "lucide-react";
import type { CoachState } from "@fitconnect/types";
import { AuthGate } from "@/components/auth-gate";
import { ZenithSectionHeader } from "@/components/elite-os/zenith-section";
import { useAuthStore } from "@/lib/auth-store";
import { fetchIdentityMe, persistActiveMode } from "@/lib/identity/client";
import { useT } from "@/lib/i18n-provider";
import { trackEvent } from "@/lib/observability/posthog";

type Activation = {
  state: CoachState;
  entitled: boolean;
  billing: "CONFIGURED" | "NOT_CONFIGURED";
  plan: { id: "coach"; name: string; available: boolean; priceDisplay: string | null };
};

type Load = { status: "LOADING" } | { status: "ERROR" } | { status: "READY"; data: Activation };

/**
 * PROFILE → BECOME A COACH → WHY COACH → FEATURES → PLAN → PAYMENT → ACTIVATION → COACH DASHBOARD.
 * Every state comes from the server (GET /api/v1/coach/activation). Activation only happens when the
 * payment provider confirms (Stripe webhook → user_subscriptions) — this page never fakes it.
 */
function CoachUpgrade() {
  const t = useT();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const [load, setLoad] = useState<Load>({ status: "LOADING" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [returnedFromCheckout, setReturnedFromCheckout] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/coach/activation", { credentials: "same-origin" });
      if (!res.ok) {
        setLoad({ status: "ERROR" });
        return null;
      }
      const data = (await res.json()) as Activation;
      setLoad({ status: "READY", data });
      return data;
    } catch {
      setLoad({ status: "ERROR" });
      return null;
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const back = params.get("subscription") === "success";
    setReturnedFromCheckout(back);
    void refresh().then((data) => {
      if (data) trackEvent("coach_plan_viewed", { state: data.state, billing: data.billing });
    });
    if (!back) return;
    // The webhook may land a few seconds after the redirect: re-check the server a few times.
    let tries = 0;
    const id = window.setInterval(async () => {
      tries += 1;
      const data = await refresh();
      if (data?.entitled) {
        trackEvent("coach_activated", {});
        window.clearInterval(id);
      }
      if (tries >= 6) window.clearInterval(id);
    }, 2500);
    return () => window.clearInterval(id);
  }, [refresh]);

  async function checkout() {
    setBusy(true);
    setMessage(null);
    trackEvent("coach_subscription_started", {});
    try {
      const res = await fetch("/api/v1/coach/activation", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "checkout", period: "monthly" })
      });
      const body = (await res.json().catch(() => ({}))) as { url?: string | null; error?: string };
      if (res.ok && body.url) {
        window.location.assign(body.url);
        return;
      }
      setMessage(body.error === "billing_not_configured" ? t("coachUpgrade", "billingNotConfigured") : "Checkout could not start. Nothing was charged.");
    } catch {
      setMessage("Checkout could not start. Nothing was charged.");
    }
    setBusy(false);
  }

  async function openCoach() {
    if (!user) return;
    setBusy(true);
    const me = await fetchIdentityMe();
    if (!me?.coach?.entitled) {
      setBusy(false);
      await refresh();
      return;
    }
    const result = await persistActiveMode("coach");
    setBusy(false);
    if (!result) {
      setMessage("Could not open the Coach experience. Try again.");
      return;
    }
    login({ ...user, role: "coach", coachId: user.coachId ?? user.id });
    router.push("/coach/dashboard");
  }

  const features = [
    { icon: Users, label: t("coachUpgrade", "featureStudents") },
    { icon: ShieldCheck, label: t("coachUpgrade", "featureMonitoring") },
    { icon: Dumbbell, label: t("coachUpgrade", "featureTraining") },
    { icon: BarChart3, label: t("coachUpgrade", "featureStats") },
    { icon: CreditCard, label: t("coachUpgrade", "featurePayments") }
  ];

  const data = load.status === "READY" ? load.data : null;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-10 pt-3" data-testid="coach-upgrade" data-state={data?.state ?? load.status}>
      <header className="flex min-h-12 items-center gap-2">
        <Link href="/profile" aria-label={t("coachUpgrade", "backToProfile")} className="flex size-11 items-center justify-center rounded-full text-white/60 hover:text-white">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </Link>
        <h1 className="zenith-screen-title">{t("coachUpgrade", "becomeCoach")}</h1>
      </header>

      <p className="text-sm text-white/60">{t("coachUpgrade", "youAreAthlete")}</p>

      <section className="zenith-card space-y-3 p-4">
        <ZenithSectionHeader label={t("coachUpgrade", "whyCoachTitle")} />
        <p className="text-sm leading-relaxed text-white/80">{t("coachUpgrade", "whyCoachBody")}</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {features.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 text-sm text-white/75">
              <Icon className="h-4 w-4 shrink-0 text-eos-voltline" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="zenith-card space-y-3 p-4" aria-busy={load.status === "LOADING" || undefined}>
        <ZenithSectionHeader label={t("coachUpgrade", "planTitle")} />
        {load.status === "LOADING" ? (
          <div className="h-16 animate-pulse rounded-2xl bg-white/[0.05]" aria-hidden />
        ) : load.status === "ERROR" || !data ? (
          <p className="text-sm text-eos-alert" role="alert">Coach plan status is unavailable. Try again later.</p>
        ) : data.entitled ? (
          <div className="space-y-3" data-testid="coach-active">
            <p className="flex items-center gap-2 font-semibold text-white">
              <CheckCircle2 className="h-5 w-5 text-eos-voltline" aria-hidden />
              {t("coachUpgrade", "coachActive")}
            </p>
            <button type="button" className="zenith-btn-primary w-full" onClick={() => void openCoach()} disabled={busy}>
              {t("coachUpgrade", "openCoachDashboard")}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold text-white">{data.plan.name}</p>
              <p className="text-sm text-white/60">{data.plan.priceDisplay ?? t("coachUpgrade", "priceAtCheckout")}</p>
            </div>
            {data.state === "PAYMENT_PENDING" ? (
              <p className="text-sm text-eos-recovery">{t("coachUpgrade", "coachPaymentPending")}</p>
            ) : null}
            {data.state === "COACH_EXPIRED" || data.state === "COACH_CANCELLED" ? (
              <p className="text-sm text-white/60">{t("coachUpgrade", "coachEnded")}</p>
            ) : null}
            {returnedFromCheckout ? (
              <p className="text-sm text-eos-telemetry" role="status">{t("coachUpgrade", "checkoutPending")}</p>
            ) : null}
            {data.billing === "NOT_CONFIGURED" ? (
              <p className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-sm text-white/70" data-testid="coach-billing-not-configured" role="status">
                {t("coachUpgrade", "billingNotConfigured")}
              </p>
            ) : (
              <button
                type="button"
                className="zenith-btn-primary w-full"
                onClick={() => void checkout()}
                disabled={busy}
                data-testid="coach-checkout"
              >
                {t("coachUpgrade", "continueToCheckout")}
              </button>
            )}
          </div>
        )}
        {message ? (
          <p className="text-sm text-eos-alert" role="alert">
            {message}
          </p>
        ) : null}
      </section>
    </div>
  );
}

export default function BecomeCoachPage() {
  return (
    <AuthGate roles={["athlete", "coach", "admin"]}>
      <CoachUpgrade />
    </AuthGate>
  );
}
