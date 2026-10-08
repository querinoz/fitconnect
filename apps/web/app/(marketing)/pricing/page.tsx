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
import { useLanguage, useLocale } from "@/lib/i18n-provider";
import { pricingCopy } from "@/lib/i18n/pricing-copy";
import { athletePlatformSurfaces, planPriceLabel } from "@/lib/stripe/pricing-display";
import type { BillingPeriod } from "@/lib/stripe/plans";

type Period = BillingPeriod;

const PLAN_ORDER = ["free", "athlete", "team", "coach"] as const;
type PlanKey = (typeof PLAN_ORDER)[number];

const PLAN_FLAGS: Record<PlanKey, { highlight?: boolean; coach?: boolean }> = {
  free: {},
  athlete: { highlight: true },
  team: {},
  coach: { coach: true }
};

const REASSURANCE_ICONS = [ShieldCheck, HeartPulse, Wallet] as const;

export default function PricingPage() {
  const [period, setPeriod] = useState<Period>("annual");
  const copy = useLocale().pricingPage;
  const { lang } = useLanguage();
  const page = pricingCopy(lang);
  const priceCopy = {
    subtitle: copy.subtitle,
    monthly: copy.platformPriceMonthly,
    annual: copy.platformPriceAnnual
  };
  const surfaces = athletePlatformSurfaces(period, priceCopy);
  const monthlyAthletePrice = athletePlatformSurfaces("monthly", priceCopy).athletePrice;
  return (
    <main id="main" className="eos-floor">
      <section className="relative isolate overflow-hidden fc-marketing-hero">
        <Atmosphere />
        <div className="fc-marketing-container text-center">
          <LabelCaps className="inline-flex items-center gap-1.5 text-eos-voltline">
            <Sparkles className="h-3.5 w-3.5" /> {page.eyebrow}
          </LabelCaps>
          <h1 className="fc-display-title fc-vt-hero mt-4 text-5xl text-balance md:text-6xl">
            {page.titleLead}{" "}
            <span className="gradient-text">{page.titleAccent}</span>
          </h1>
          <p className="fc-body-muted mx-auto mt-6 max-w-2xl text-lg">{surfaces.hero}</p>

          <div className="mt-8">
            <MagneticToggle
              value={period}
              onChange={setPeriod}
              options={[
                { value: "monthly" as const, label: copy.monthly },
                { value: "annual" as const, label: copy.annual }
              ]}
            />
          </div>
        </div>
      </section>

      <section className="fc-marketing-container pb-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {PLAN_ORDER.map((key) => {
            const plan = copy.plans[key];
            const flags = PLAN_FLAGS[key];
            const priceLabel =
              key === "athlete"
                ? surfaces.athletePrice
                : key === "free"
                  ? null
                  : planPriceLabel(key, period, priceCopy);
            return (
              <BentoCard
                key={key}
                elevation={flags.highlight ? "glass" : "1"}
                className={cn(
                  "relative flex flex-col p-7",
                  flags.highlight && "border-eos-voltline/30 shadow-[0_0_40px_-12px_rgba(200,255,0,0.25)]"
                )}
              >
                  {/* Badges sit inside the card: the card clips overflow, so a negative offset cut them. */}
                  {flags.highlight || flags.coach ? (
                    <span
                      data-testid={`pricing-badge-${key}`}
                      className={cn(
                        "mb-3 inline-flex w-fit items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-ink-950",
                        flags.highlight ? "bg-volt-500 shadow-[0_0_18px_-4px_var(--eos-glow-volt)]" : "bg-connect-500"
                      )}
                    >
                      {flags.highlight ? <Sparkles className="h-3 w-3" aria-hidden /> : null}
                      {flags.highlight ? page.popular : page.forCoaches}
                    </span>
                  ) : null}
                  <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                  <p className="mt-1 text-sm text-ink-400 min-h-[44px]">{plan.desc}</p>
                  {priceLabel ? (
                    <p
                      className={cn(
                        "mt-5 font-bold font-display gradient-text leading-snug text-balance",
                        period === "annual" ? "text-lg sm:text-xl" : "text-4xl"
                      )}
                    >
                      {priceLabel}
                    </p>
                  ) : null}
                  <ul className="mt-5 space-y-2.5 flex-1">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-start gap-2 text-sm text-ink-200"
                      >
                        <div className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-volt-500/15 text-volt-400">
                          <Check className="h-3 w-3" />
                        </div>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <PricingCta plan={key} period={period} variant={flags.highlight ? "default" : "outline"}>
                      {plan.cta}
                    </PricingCta>
                  </div>
              </BentoCard>
            );
          })}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {page.reassurance.map((r, index) => {
            const Icon = REASSURANCE_ICONS[index] ?? ShieldCheck;
            return (
            <BentoCard key={r.title} elevation="1" className="flex gap-3 p-5">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-volt-500/10 text-volt-300">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-100">{r.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-400">{r.body}</p>
              </div>
            </BentoCard>
            );
          })}
        </div>
      </section>

      <section className="fc-marketing-container fc-marketing-section">
        <BentoCard elevation="1" className="p-8 md:p-10">
            <div className="flex items-baseline justify-between flex-wrap gap-3">
              <div>
                <p className="eyebrow">{page.ratesEyebrow}</p>
                <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold">
                  {page.ratesTitle}
                </h2>
              </div>
              <p className="text-xs text-ink-500">
                {page.ratesNote}
              </p>
            </div>
            <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {page.sports.map((sport) => (
                <div
                  key={sport}
                  className="rounded-2xl border border-ink-800 bg-ink-950/40 p-5"
                >
                  <p className="font-display font-semibold text-lg">{sport}</p>
                  <p className="mt-3 text-sm font-semibold text-ink-300">{page.ratesCell}</p>
                  <p className="mt-1 text-xs text-ink-500">{page.ratesCellNote}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-ink-500">
              {page.ratesFooter}
            </p>
        </BentoCard>
      </section>

      <section className="fc-marketing-container py-12">
        <BentoCard elevation="glass" className="grid items-center gap-6 p-8 md:grid-cols-2 md:p-10">
            <div>
              <p className="fc-eyebrow text-volt-400">{page.compareEyebrow}</p>
              <h2 className="mt-2 font-display text-2xl md:text-3xl font-bold">
                {page.compareTitle}
              </h2>
              <p className="mt-3 text-ink-300">
                {page.compareBody}
              </p>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center justify-between rounded-xl bg-ink-950/60 px-4 py-3">
                <span className="text-ink-300">Future</span>
                <span className="font-display font-bold text-ink-100">{page.pending}</span>
              </li>
              <li className="flex items-center justify-between rounded-xl bg-ink-950/60 px-4 py-3">
                <span className="text-ink-300">Caliber</span>
                <span className="font-display font-bold text-ink-100">{page.pending}</span>
              </li>
              <li className="flex items-center justify-between rounded-2xl bg-glass-md px-4 py-3 ring-1 ring-volt-500/30">
                <span className="font-medium text-ink-100">
                  {page.blendedLabel}
                </span>
                <span className="font-display font-bold gradient-text">{page.noData}</span>
              </li>
            </ul>
        </BentoCard>
        <p className="mt-3 text-center text-xs text-ink-500">
            {page.compareFooter}
        </p>
      </section>

      <ComparisonTable />

      <section className="fc-marketing-container fc-marketing-section">
        <h2 className="fc-display-title text-center text-3xl md:text-4xl">{page.faqTitle}</h2>
        <div className="mx-auto mt-8 max-w-4xl space-y-3">
          {page.faqs.map((f) => (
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
                <p className="mt-3 text-ink-400 text-sm leading-relaxed">
                  {f.a.replaceAll("{monthlyPrice}", monthlyAthletePrice)}
                </p>
              </details>
            ))}
        </div>
      </section>

      <Faqs />
      <Cta />
    </main>
  );
}

