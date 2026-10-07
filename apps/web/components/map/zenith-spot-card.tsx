"use client";

import { Bookmark, MapPin, Navigation, ShieldCheck, Star } from "lucide-react";
import { dict } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n-provider";
import type { SkillLevel, SpotSummary } from "@/lib/spots/types";
import { cn } from "@/lib/utils";
import { formatDistance } from "./map-filters";

function KindBadge({ spot, master, secret }: { spot: SpotSummary; master: string; secret: string }) {
  if (spot.spotKind === "STANDARD") return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        spot.spotKind === "MASTER" ? "bg-eos-iris/25 text-eos-iris-soft" : "bg-white/10 text-white/70"
      )}
    >
      {spot.spotKind === "MASTER" ? master : secret}
    </span>
  );
}

function skillText(
  skill: SkillLevel | null,
  t: ReturnType<typeof useLanguage>["t"]
): string | null {
  if (!skill) return null;
  if (skill === "BEGINNER") return t("spot", "skillBeginner");
  if (skill === "AMATEUR") return t("spot", "skillAmateur");
  if (skill === "ADVANCED") return t("spot", "skillAdvanced");
  return t("spot", "skillProfessional");
}

function Stat({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="min-w-0">
      <p
        className={cn(
          "truncate whitespace-nowrap font-display text-base font-bold tabular-nums leading-tight",
          value ? "text-white" : "text-white/35"
        )}
      >
        {value ?? "—"}
      </p>
      <p className="truncate text-[11px] text-white/45">{label}</p>
    </div>
  );
}

/**
 * Canva spot card (map sheet · TRAIN "Best spot today").
 * Photo slot keeps Canva geometry; with no photo it shows a neutral map-pin tile — never stock imagery.
 * Exact coordinates are never read here: public DTOs carry approximate positions only.
 */
export function ZenithSpotCard({
  spot,
  onNavigate,
  navigateDisabled,
  compact = false,
  className,
  conditionLine
}: {
  spot: SpotSummary;
  onNavigate?: () => void;
  navigateDisabled?: boolean;
  compact?: boolean;
  className?: string;
  conditionLine?: string | null;
}) {
  const { lang, t } = useLanguage();
  const distance = formatDistance(spot.distanceM);
  const skill = skillText(spot.skillLevel, t);
  const rating = spot.ratingAvg != null ? spot.ratingAvg.toFixed(1) : null;
  const sportName = (dict[lang].spotSport as Record<string, string>)[spot.sportKey] ?? spot.sportKey;
  const meta = [sportName, skill, spot.region].filter(Boolean).join(" · ");

  return (
    <article className={cn("space-y-3", className)} data-testid="zenith-spot-card" data-spot-kind={spot.spotKind}>
      {conditionLine ? (
        <p className="whitespace-normal break-words text-xs leading-snug text-white/85" data-testid="spot-condition-line">
          {conditionLine}
        </p>
      ) : null}
      <div className="flex gap-3">
        <div
          className={cn(
            "flex shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-eos-iris/25 via-eos-carbon to-eos-floor",
            compact ? "size-14" : "h-[7.5rem] w-28"
          )}
          aria-hidden
        >
          <MapPin className={cn("text-white/40", compact ? "h-5 w-5" : "h-7 w-7")} />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start gap-2">
            <h3 className={cn("min-w-0 truncate font-semibold text-white", compact ? "text-[15px]" : "text-lg")}>
              {spot.name}
            </h3>
            <KindBadge spot={spot} master={t("spot", "kindMaster")} secret={t("spot", "kindSecret")} />
          </div>
          <p className="truncate text-xs capitalize text-white/55">{meta}</p>
          {compact ? null : (
            <div className="flex items-center gap-2 text-xs text-white/60">
              {rating ? (
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-eos-voltline text-eos-voltline" aria-hidden />
                  {rating}
                  <span className="text-white/40">({spot.reviewCount})</span>
                </span>
              ) : (
                <span className="text-white/40">{t("spot", "noRatings")}</span>
              )}
              {spot.certificationStatus === "MASTER" ? (
                <span className="inline-flex items-center gap-1 text-eos-telemetry">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                  {t("spot", "verifiedSpot")}
                </span>
              ) : null}
            </div>
          )}
          {!compact && spot.accessWarning ? (
            <p className="text-xs text-eos-recovery">{spot.accessWarning}</p>
          ) : null}
          {!compact && spot.permissionRequired ? (
            <p className="text-xs text-white/55">{t("spot", "permissionRequired")}</p>
          ) : null}
        </div>
        {compact && onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            disabled={navigateDisabled}
            aria-label={`${t("spot", "routeTo")} ${spot.name}`}
            className="flex size-11 shrink-0 items-center justify-center self-center rounded-full border border-white/10 bg-white/[0.06] text-eos-telemetry disabled:opacity-40"
          >
            <Navigation className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {compact ? null : (
        <div className="flex items-end gap-2">
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-2">
            <Stat label={t("spot", "distance")} value={distance} />
            <Stat label={t("spot", "skill")} value={skill} />
            <Stat label={t("spot", "rating")} value={rating} />
          </div>
          <button
            type="button"
            aria-label={`${t("spot", "saveSpot")} ${spot.name}`}
            className="flex size-11 items-center justify-center rounded-full text-white/55 hover:text-white"
            disabled
            title={t("spot", "saveUnavailable")}
          >
            <Bookmark className="h-5 w-5" aria-hidden />
          </button>
          {onNavigate ? (
            <button
              type="button"
              onClick={onNavigate}
              disabled={navigateDisabled}
              aria-label={`${t("spot", "routeTo")} ${spot.name}`}
              className="flex size-12 items-center justify-center rounded-full bg-eos-voltline text-eos-floor shadow-[0_8px_24px_-6px_color-mix(in_srgb,var(--eos-voltline)_50%,transparent)] disabled:opacity-40"
            >
              <Navigation className="h-5 w-5 fill-current" aria-hidden />
            </button>
          ) : null}
        </div>
      )}
    </article>
  );
}
