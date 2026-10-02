"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, X } from "lucide-react";
import { ZenithSheet } from "@/components/elite-os/zenith-sheet";
import { useT } from "@/lib/i18n-provider";
import {
  gpsSupported,
  listSportGroups,
  type SportGroupId,
  type SportId
} from "@/lib/sport-intelligence/sport-registry";
import { cn } from "@/lib/utils";

/**
 * ZenithSportSelector — the one sport selector (SPORT → SPORT GROUP → SPORT).
 * Level 1 lists groups, level 2 lists the group's sports with search. Opens as a modal sheet.
 */
export function ZenithSportSelector({
  open,
  current,
  onSelect,
  onClose
}: {
  open: boolean;
  current: SportId;
  onSelect: (sport: SportId) => void;
  onClose: () => void;
}) {
  const t = useT();
  const groups = useMemo(() => listSportGroups(), []);
  const [groupId, setGroupId] = useState<SportGroupId | null>(null);
  const [query, setQuery] = useState("");
  const firstRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const currentGroup = groups.find((g) => g.sports.some((s) => s.id === current));
    setGroupId(currentGroup?.id ?? null);
    setQuery("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    window.setTimeout(() => firstRef.current?.focus(), 0);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, current, groups, onClose]);

  if (!open) return null;
  const group = groups.find((g) => g.id === groupId) ?? null;
  const q = query.trim().toLowerCase();
  const sports = (group?.sports ?? []).filter(
    (s) => !q || s.label.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
  );

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-eos-floor/70" onClick={onClose}>
      <ZenithSheet
        role="dialog"
        aria-modal="true"
        aria-label={t("zenith", "changeSport")}
        className="mx-auto w-full max-w-2xl pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        onClick={(e) => e.stopPropagation()}
        data-testid="zenith-sport-selector"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          {group ? (
            <button
              ref={firstRef}
              type="button"
              onClick={() => setGroupId(null)}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-white/70 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden />
              {group.label}
            </button>
          ) : (
            <h2 className="text-base font-semibold text-white">{t("zenith", "changeSport")}</h2>
          )}
          <button
            ref={group ? undefined : firstRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-full text-white/55 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        {!group ? (
          <div data-testid="sport-selector-groups">
            <p className="zenith-section-label mb-2">Level 1 · Sport groups</p>
            <div className="grid grid-cols-2 gap-2" role="listbox" aria-label="Sport groups">
              {groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  role="option"
                  aria-selected={g.sports.some((s) => s.id === current)}
                  onClick={() => {
                    setGroupId(g.id);
                    setQuery("");
                  }}
                  className={cn(
                    "zenith-card flex min-h-14 flex-col items-start justify-center px-4 text-left",
                    g.sports.some((s) => s.id === current) && "border-eos-voltline/60"
                  )}
                >
                  <span className="text-sm font-semibold text-white">{g.label}</span>
                  <span className="text-[11px] text-white/45">{g.sports.length} sports</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3" data-testid="sport-selector-level2">
            <p className="zenith-section-label">Level 2 · {group.label}</p>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sports"
              aria-label="Search sports"
              className="min-h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-eos-voltline/60"
              data-testid="sport-selector-search"
            />
            <div className="flex flex-wrap gap-2" role="listbox" aria-label="Sports in group">
              {sports.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="option"
                  aria-selected={current === s.id}
                  onClick={() => {
                    onSelect(s.id);
                    onClose();
                  }}
                  className="zenith-chip min-h-11"
                  data-active={current === s.id ? "true" : undefined}
                >
                  {s.label}
                  {gpsSupported(s.id) ? <span className="ml-1.5 text-[10px] opacity-60">GPS</span> : null}
                </button>
              ))}
              {sports.length === 0 ? <p className="text-sm text-white/50">No sport matches “{query}”.</p> : null}
            </div>
          </div>
        )}
      </ZenithSheet>
    </div>
  );
}
