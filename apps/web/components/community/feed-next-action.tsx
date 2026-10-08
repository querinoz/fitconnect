"use client";

import Link from "next/link";
import { Play, Target } from "@phosphor-icons/react";
import { ZenithSectionHeader } from "@/components/elite-os/zenith-section";
import { useT } from "@/lib/i18n-provider";
import type { NextActionView } from "@/lib/train/today-training";
import { cn } from "@/lib/utils";

export type FeedNextActionProps = {
  /** Real next session (from GET /api/v1/training/today). `null` → honest empty state. */
  action?: NextActionView | null;
  loading?: boolean;
  href?: string;
  className?: string;
};

/**
 * Canva "YOUR NEXT ACTION". Bridges Feed → TRAIN with the athlete's real session.
 * No session → no invented workout: the card says so and routes to TRAIN.
 */
export function FeedNextAction({ action = null, loading = false, href = "/train", className }: FeedNextActionProps) {
  const t = useT();
  const available = Boolean(action?.title);

  return (
    <section
      className={cn("zenith-card space-y-3 p-4", className)}
      data-testid="feed-next-action"
      data-state={loading ? "LOADING" : available ? "AVAILABLE" : "MISSING"}
      aria-busy={loading || undefined}
    >
      <ZenithSectionHeader label={t("zenith", "nextAction")} as="h2" />

      {loading ? (
        <div className="space-y-2" aria-hidden>
          <div className="h-5 w-40 animate-pulse rounded bg-white/10" />
          <div className="h-3.5 w-28 animate-pulse rounded bg-white/[0.06]" />
        </div>
      ) : available && action ? (
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1">
            <h3 className="truncate text-[17px] font-bold leading-tight text-white">{action.title}</h3>
            <p className="text-[12px] text-white/60">{action.meta}</p>
            {action.insight ? (
              <p className="flex items-start gap-1.5 pt-1.5 text-[12px] text-white/75">
                <Target size={14} weight="bold" className="mt-px shrink-0 text-eos-voltline" aria-hidden />
                <span className="line-clamp-2">{action.insight}</span>
              </p>
            ) : null}
          </div>
          {action.bars.length > 0 ? (
            <div className="flex h-14 shrink-0 items-end gap-[3px]" aria-hidden data-testid="feed-next-action-profile">
              {action.bars.map((h, i) => (
                <span
                  key={i}
                  className="w-[5px] rounded-sm bg-eos-voltline"
                  style={{ height: `${Math.round(h * 100)}%`, opacity: 0.45 + h * 0.55 }}
                />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-white/55">{t("zenith", "nextActionEmpty")}</p>
      )}

      <Link
        href={href}
        className="zenith-btn-primary w-full gap-2"
        data-testid="feed-next-action-cta"
      >
        {available ? <Play size={16} weight="fill" aria-hidden /> : null}
        {available ? t("zenith", "startWorkout") : t("zenith", "openTrain")}
      </Link>
    </section>
  );
}
