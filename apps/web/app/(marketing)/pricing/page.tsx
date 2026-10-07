"use client";

import { useState } from "react";
import { Cta } from "@/components/cta";
import { ComparisonTable } from "@/components/comparison-table";
import { Faqs } from "@/components/faqs";
import { PricingCta } from "@/components/marketing/pricing-cta";
import { Atmosphere } from "@/components/marketing/atmosphere";
import {
  Check,
  HeartPulse,
  Sparkles,
  ShieldCheck,
  Wallet
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BentoCard } from "@/components/elite-os/bento-card";
import { LabelCaps } from "@/components/elite-os/typography";
import { MagneticToggle } from "@/components/ui-glass/form-system";

type Period = "monthly" | "annual";

const plans = [
  {
    name: "Free",
    monthly: 0,
    annual: 0,
    desc: "Discover trainers, read reviews, save favourites.",
    cta: "Start free",
    features: [
      "Unlimited browsing",
      "Save favourites",
      "Coach finder quiz",
      "Read every review on the platform",
      "Email support"
    ]
  },
  {
    name: "Athlete",
    monthly: 12,
    annual: 9,
    highlight: true,
    desc: "Everything you need for serious progress. Pay per session on top.",
    cta: "Start Athlete",
    features: [
      "Unlimited bookings",
      "Intro call · NOT_VERIFIED",
      "Full athlete dashboard (HRV, sleep, AI workout)",
      "Programs library + lifetime updates",
      "Priority support · response time NOT_VERIFIED",
      "Recovery-aware booking",
      "Community & clubs access"
    ]
  },
  {
    name: "Team",
    monthly: 29,
    annual: 24,
    desc: "Built for households, run clubs, training partners.",
    cta: "Start Team",
    features: [
      "Athlete profiles · cap NOT_VERIFIED",
      "Shared training calendar",
      "Group session discount · NOT_VERIFIED",
      "Family-friendly billing",
      "Everything in Athlete"
    ]
  },
  {
    name: "Coach",
    monthly: 29,
    annual: 24,
    coach: true,
    desc: "Run your coaching business from one app. Keep 85%.",
    cta: "Apply as coach",
    features: [
      "Active clients · cap NOT_VERIFIED",
      "Plan builder + exercise library",
      "Stripe Connect payouts",
      "Marketing tools + featured listings",
      "Trainer analytics + retention dashboard",
      "Group sessions & cohort coaching",
      "Custom branded coach page"
    ]
  }
];

const reassurance = [
  {
    icon: ShieldCheck,
    title: "Intro call",
    body: "A free intro with every coach is NOT_VERIFIED. Switching coaches is available; your athlete profile travels with you."
  },
  {
    icon: HeartPulse,
    title: "No 12-month contracts",
    body: "Pause any time, no questions asked. We don't think anyone should pay for a service they're not using."
  },
  {
    icon: Wallet,
    title: "Honest take-home",
    body: "Coaches keep 85% of every paid booking. That is the platform fee in billing code (15% platform / 85% coach). A marketplace ranking and a published P&L are NOT_VERIFIED."
  }
];

const sessionPriceExamples = [
  "Yoga",
  "Strength",
  "Surf",
  "Climbing",
  "Running",
  "Cycling"
];

const pricingFaqs = [
  {
    q: "Why is the platform fee so low compared to Future or Caliber?",
    a: "FitConnect charges a platform fee (€12/mo) and lets you choose a coach at their hourly rate. You pay for the sessions you book. A savings percentage versus Future or Caliber is NOT_VERIFIED."
  },
  {
    q: "Do you take a cut from coaches?",
    a: "Yes — a 15% platform fee on paid bookings. Coaches keep 85%. That split is the billing policy in code. A claim that it is the highest take-home on any marketplace, and a published P&L, are NOT_VERIFIED."
  },
  {
    q: "What happens if my coach cancels?",
    a: "Cancellation credit and re-pair time are NOT_VERIFIED. There is no measured refund bonus or response SLA in the product policy."
  },
  {
    q: "Can I cancel any time?",
    a: "Yes. Your subscription pauses immediately and you keep access until the end of the current billing cycle. No retention emails, no friction."
  }
];

export default function PricingPage() {
  const [period, setPeriod] = useState<Period>("annual");
  return (
    <main id="main" className="eos-floor">
      <section className="relative isolate overflow-hidden fc-marketing-hero">
        <Atmosphere />
        <div className="fc-marketing-container text-center">
          <LabelCaps className="inline-flex items-center gap-1.5 text-eos-voltline">
            <Sparkles className="h-3.5 w-3.5" /> PRICING TELEMETRY
          </LabelCaps>
          <h1 className="fc-display-title fc-vt-hero mt-4 text-5xl text-balance md:text-6xl">
            Deploy{" "}
            <span className="gradient-text">Athlete OS & Coach OS</span>
          </h1>
          <p className="fc-body-muted mx-auto mt-6 max-w-2xl text-lg">
            €12/mo for the platform. Your coach&apos;s rate is whatever they set. No hidden
            session fees. No 12-month contracts. Pause whenever your life needs it.
          </p>

          <div className="mt-8">
            <MagneticToggle
              value={period}
              onChange={setPeriod}
              options={[
                { value: "monthly" as const, label: "Monthly" },
                { value: "annual" as const, label: "Annual" }
              ]}
            />
          </div>
        </div>
      </section>

      <section className="fc-marketing-container pb-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((p) => {
            const price = period === "monthly" ? p.monthly : p.annual;
            return (
              <BentoCard
                key={p.name}
                elevation={p.highlight ? "glass" : "1"}
                className={cn(
                  "relative flex flex-col p-7",
                  p.highlight && "border-eos-voltline/30 shadow-[0_0_40px_-12px_rgba(200,255,0,0.25)]"
                )}
              >
                  {p.highlight && (
                    <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-volt-500 px-3 py-0.5 text-xs font-bold text-ink-950">
                      <Sparkles className="h-3 w-3" /> Most popular
                    </span>
                  )}
                  {p.coach && (
                    <span className="absolute -top-3 left-6 rounded-full bg-connect-500 px-3 py-0.5 text-xs font-bold text-ink-950">
                      For coaches
                    </span>
                  )}
                  <h3 className="font-display text-xl font-bold">{p.name}</h3>
                  <p className="mt-1 text-sm text-ink-400 min-h-[44px]">{p.desc}</p>
                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-bold font-display gradient-text">
                      €{price}
                    </span>
                    <span className="text-ink-400 text-sm">/month</span>
                  </div>
                  {period === "annual" && p.monthly > 0 && (
                    <p className="text-[11px] text-ink-500">
                      billed €{price * 12} / year
                    </p>
                  )}
                  <ul className="mt-5 space-y-2.5 flex-1">
                    {p.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2 text-sm text-ink-200"
                      >
                        <div className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-volt-500/15 text-volt-400">
                          <Check className="h-3 w-3" />
                        </div>
                        <span dangerouslySetInnerHTML={{ __html: f }} />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <PricingCta planName={p.name} period={period} variant={p.highlight ? "default" : "outline"}>
                      {p.cta}
                    </PricingCta>
                  </div>
              </BentoCard>
            );
          })}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {reassurance.map((r) => (
            <BentoCard key={r.title} elevation="1" className="flex gap-3 p-5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-volt-500/10 text-volt-300">
                <r.icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-100">{r.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-400">{r.body}</p>
              </div>
            </BentoCard>
          ))}
        </div>
      </section>

      <section className="fc-marketing-container fc-marketing-section">
        <BentoCard elevation="1" className="p-8 md:p-10">
            <div className="flex items-baseline justify-between flex-wrap gap-3">
              <div>
                <p className="eyebrow">Per-session rates</p>
                <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold">
                  What your coach actually costs
                </h2>
              </div>
              <p className="text-xs text-ink-500">
                Coaches set their own rate. Marketplace medians are DATA REQUIRED.
              </p>
            </div>
            <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {sessionPriceExamples.map((sport) => (
                <div
                  key={sport}
                  className="rounded-2xl border border-ink-800 bg-ink-950/40 p-5"
                >
                  <p className="font-display font-semibold text-lg">{sport}</p>
                  <p className="mt-3 text-sm font-semibold text-ink-300">DATA REQUIRED</p>
                  <p className="mt-1 text-xs text-ink-500">No measured session-rate median.</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-ink-500">
              Trainers set their own rate. Intro discounts are NOT_VERIFIED.
            </p>
        </BentoCard>
      </section>

      <section className="fc-marketing-container py-12">
        <BentoCard elevation="glass" className="grid items-center gap-6 p-8 md:grid-cols-2 md:p-10">
            <div>
              <p className="fc-eyebrow text-volt-400">Price comparison</p>
              <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold">
                Cost versus other coaching products
              </h2>
              <p className="mt-3 text-ink-300">
                Competitor prices and a blended monthly total need a measured source.
              </p>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center justify-between rounded-xl bg-ink-950/60 px-4 py-3">
                <span className="text-ink-300">Future</span>
                <span className="font-display font-bold text-ink-100">NOT_VERIFIED</span>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-ink-950/60 px-4 py-3">
                <span className="text-ink-300">Caliber</span>
                <span className="font-display font-bold text-ink-100">NOT_VERIFIED</span>
              </li>
              <li className="flex items-center justify-between rounded-2xl bg-glass-md px-4 py-3 ring-1 ring-volt-500/30">
                <span className="font-medium text-ink-100">
                  FitConnect blended session total
                </span>
                <span className="font-display font-bold gradient-text">DATA REQUIRED</span>
              </li>
            </ul>
        </BentoCard>
        <p className="mt-3 text-center text-xs text-ink-500">
            A percentage saving versus other products is NOT_VERIFIED. The platform fee on this
            page is the price in billing code.
        </p>
      </section>

      <ComparisonTable />

      <section className="fc-marketing-container fc-marketing-section">
        <h2 className="fc-display-title text-center text-3xl md:text-4xl">Pricing FAQs</h2>
        <div className="mx-auto mt-8 max-w-4xl space-y-3">
          {pricingFaqs.map((f) => (
            <details
              key={f.q}
              className="group fc-radius-card border border-glass-border bg-glass-md p-5 open:border-volt-500/30 open:bg-glass-hi"
            >
                <summary className="cursor-pointer flex items-center justify-between gap-4 list-none">
                  <h3 className="font-semibold text-ink-100">{f.q}</h3>
                  <span className="text-ink-400 group-open:rotate-45 transition-transform text-xl">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-ink-400 text-sm leading-relaxed">{f.a}</p>
              </details>
            ))}
        </div>
      </section>

      <Faqs />
      <Cta />
    </main>
  );
}

