"use client";

import { useLocale, useT } from "@/lib/i18n-provider";

/**
 * Honest empty state. There is no live celebration source, so this ribbon
 * does not invent athletes, results, stock photos, or a live badge.
 */
export function CelebrationRibbon() {
  const t = useT();
  const status = useLocale().communityFeed.status;

  return (
    <section
      aria-label={t("community", "celebrationsHeading")}
      data-testid="community-celebrations"
      data-state="UNAVAILABLE"
      className="mb-8 rounded-3xl border border-ink-800 bg-ink-950/60 p-5 md:p-6"
    >
      <p className="eyebrow">{t("community", "celebrationsHeading")}</p>
      <p className="mt-2 font-display text-lg font-semibold text-ink-50">{status.unavailable}</p>
      <p className="mt-1 max-w-xl text-sm text-ink-400">
        {status.celebrationsMissing}
      </p>
    </section>
  );
}
