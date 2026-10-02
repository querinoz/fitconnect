"use client";

import Link from "next/link";
import { Atmosphere } from "@/components/marketing/atmosphere";
import { LabelCaps } from "@/components/elite-os/typography";
import { BentoCard } from "@/components/elite-os/bento-card";

/**
 * Public investor hub — Level 1 (PUBLIC) only.
 * No secrets, no proprietary algorithms, no fabricated traction.
 */
export default function InvestorsPage() {
  return (
    <div className="relative isolate min-h-[70vh]">
      <Atmosphere />
      <div className="relative mx-auto max-w-4xl space-y-12 px-4 py-16 md:py-24">
        <header className="space-y-4">
          <LabelCaps className="text-eos-voltline">Investors</LabelCaps>
          <h1 className="font-display text-4xl font-bold tracking-tight text-eos-on-surface md:text-5xl">
            FitConnect™ — Sports Intelligence Platform
          </h1>
          <p className="max-w-2xl text-base text-eos-on-surface-muted md:text-lg">
            One account for athletes and coaches. Training, recovery, location intelligence,
            nutrition, and AI adaptation — with a social layer built for athletes, not an activity log.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <BentoCard className="space-y-2 p-6">
            <h2 className="text-lg font-semibold text-eos-on-surface">Problem</h2>
            <p className="text-sm text-eos-on-surface-muted">
              Serious athletes generate signals across wearables, plans, and coaches — but those
              systems rarely agree on what to do next. Decisions stay fragmented.
            </p>
          </BentoCard>
          <BentoCard className="space-y-2 p-6">
            <h2 className="text-lg font-semibold text-eos-on-surface">Solution</h2>
            <p className="text-sm text-eos-on-surface-muted">
              FitConnect connects sport context → readiness → action (TRAIN) → progression, with a
              first-class Sports Intelligence Map™ for where to train — not a generic fitness feed.
            </p>
          </BentoCard>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-eos-on-surface">Product surfaces</h2>
          <ul className="grid gap-2 text-sm text-eos-on-surface-muted sm:grid-cols-2">
            <li>Feed — social layer + your next action</li>
            <li>Sports Intelligence Map — spots, skill, privacy</li>
            <li>TRAIN — primary action hub</li>
            <li>Ascend / Dashboard — athlete intelligence</li>
            <li>Nutrition — sport-aware fueling</li>
            <li>Profile — identity, devices, settings (ONE LOGIN)</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-eos-on-surface">Status (factual)</h2>
          <p className="text-sm text-eos-on-surface-muted">
            Engineering is advanced across Web (Next.js), Android (Compose), and Wear. Hosted
            preview:{" "}
            <a
              className="text-eos-voltline underline-offset-2 hover:underline"
              href="https://fitconnect-phi.vercel.app"
              rel="noreferrer"
              target="_blank"
            >
              fitconnect-phi.vercel.app
            </a>
            . Production release remains a deliberate go/no-go gate — we do not claim live user or
            revenue traction here.
          </p>
          <p className="text-sm text-eos-on-surface-muted">
            Traction metrics: <span className="font-mono text-eos-on-surface">NOT YET MEASURED</span>{" "}
            for public disclosure.
          </p>
        </section>

        <section className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="text-xl font-semibold text-eos-on-surface">Request materials</h2>
          <p className="text-sm text-eos-on-surface-muted">
            Qualified investors may request a confidential data-room overview (deck, roadmap,
            technical diligence summary). Source code and secrets are not part of the public layer.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="mailto:investors@fitconnect.app?subject=FitConnect%20investor%20inquiry"
              className="zenith-btn-primary min-h-12 px-5 text-sm"
            >
              Contact investors@fitconnect.app
            </a>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white/80"
            >
              Product home
            </Link>
            <Link
              href="/signin"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white/80"
            >
              Open live app
            </Link>
          </div>
        </section>

        <p className="text-xs text-white/35">
          Classification: PUBLIC · Version 1.0 · 2026-09-24 · No confidential financials on this page.
        </p>
      </div>
    </div>
  );
}
