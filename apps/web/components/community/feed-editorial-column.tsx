"use client";

import Link from "next/link";
import { feedCopy } from "@/components/community/feed-copy";
import { FeedNextAction } from "@/components/community/feed-next-action";
import { useLanguage, useT } from "@/lib/i18n-provider";
import type { NextActionView } from "@/lib/train/today-training";

/**
 * Desktop editorial rail for Feed — glass plate, not a phone-width card stack.
 * Honest copy only; next-action uses real today-training data (or MISSING).
 */
export function FeedEditorialColumn({
  action,
  loading
}: {
  action: NextActionView | null;
  loading: boolean;
}) {
  const t = useT();
  const { lang } = useLanguage();
  const copy = feedCopy(lang);

  return (
    <aside
      className="mt-4 hidden lg:col-span-5 lg:mt-6 lg:block"
      data-testid="feed-editorial-column"
    >
      <div
        className="eos-feed-editorial sticky top-4 space-y-6 p-6"
        data-testid="feed-context"
        data-glass="1"
      >
        <header className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-eos-voltline">
            {t("zenith", "feedTitle")}
          </p>
          <h2 className="max-w-[16ch] font-display text-[1.75rem] font-bold leading-[1.15] tracking-tight text-white">
            {copy.emptyTitle}
          </h2>
          <p className="max-w-prose text-sm leading-relaxed text-white/65">{copy.emptyBody}</p>
        </header>

        <div className="h-px w-full bg-gradient-to-r from-white/25 via-white/10 to-transparent" aria-hidden />

        <FeedNextAction
          action={action}
          loading={loading}
          className="eos-feed-editorial__next border-0 bg-transparent p-0 shadow-none backdrop-blur-none"
        />

        <nav className="flex flex-col gap-1 border-t border-white/10 pt-4" aria-label={t("zenith", "feedTitle")}>
          <Link
            href="/notifications"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline hover:underline"
          >
            {t("zenith", "notifications")}
          </Link>
          <Link
            href="/coaches"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-white/75 hover:text-white"
          >
            {copy.discover}
          </Link>
        </nav>
      </div>
    </aside>
  );
}
