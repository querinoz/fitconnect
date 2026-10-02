"use client";

import Link from "next/link";
import { ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ShellNavItem } from "@/lib/shell/nav-config";

/**
 * Canva Zenith dock: Feed · Map · [TRAIN FAB / ChevronUp] · Ascend · Profile
 * FAB: Voltline disc, floor-colored chevron with the TRAIN label inside (Canva reference).
 * Tokens only — no raw brand hex (Elite Surface rule).
 */
export function EliteMobileDock({
  items,
  active,
  trainHref,
  trainLabel = "Train"
}: {
  items: ShellNavItem[];
  active: string;
  trainHref?: string;
  trainLabel?: string;
  /** Kept for EliteAppShell callers; labels now live under each tab. */
  activeLabel?: string;
}) {
  const cradle = Boolean(trainHref) && items.length >= 4;
  const left = cradle ? items.slice(0, 2) : items;
  const right = cradle ? items.slice(2) : [];
  const trainActive = trainHref
    ? active === trainHref || active.startsWith(`${trainHref}/`)
    : false;

  return (
    <nav
      aria-label="Primary"
      className="eos-mobile-dock fixed inset-x-0 z-50 lg:hidden"
      data-zenith-nav="canva-parity"
    >
      <div className="relative w-full">
        <div
          className={cn(
            "border-t border-white/10 bg-eos-floor/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-[20px]",
            cradle ? "min-h-[3.75rem] pt-1" : "min-h-[3.75rem]"
          )}
        >
          <ul className="flex h-full items-end justify-around px-1 pb-1">
            {left.map((item) => (
              <DockTab key={item.href} item={item} active={active} />
            ))}
            {cradle ? <li className="w-20 shrink-0" aria-hidden /> : null}
            {right.map((item) => (
              <DockTab key={item.href} item={item} active={active} />
            ))}
          </ul>
        </div>
        {trainHref ? (
          <Link
            href={trainHref}
            aria-label={trainLabel}
            aria-current={trainActive ? "page" : undefined}
            data-testid="zenith-train-fab"
            className="absolute left-1/2 top-0 flex size-[4.25rem] -translate-x-1/2 -translate-y-[28%] flex-col items-center justify-center rounded-full bg-eos-voltline text-eos-floor shadow-[0_10px_28px_-4px_color-mix(in_srgb,var(--eos-voltline)_45%,transparent)] ring-4 ring-eos-floor focus-visible:outline-none focus-visible:ring-eos-telemetry"
          >
            <ChevronUp className="-mb-1 h-7 w-7" strokeWidth={3} aria-hidden />
            <span className="text-[10px] font-extrabold uppercase leading-none tracking-[0.08em]" aria-hidden>
              {trainLabel}
            </span>
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

function DockTab({ item, active }: { item: ShellNavItem; active: string }) {
  const Icon = item.icon;
  const isActive =
    active === item.href ||
    (item.href !== "/" && active.startsWith(item.href));
  return (
    <li className="flex-1">
      <Link
        href={item.href}
        aria-label={item.label}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "mx-auto flex min-h-12 w-full max-w-[4.5rem] flex-col items-center justify-end gap-0.5 text-[10px] font-medium",
          isActive ? "text-eos-voltline" : "text-white/45"
        )}
      >
        <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.25 : 1.75} />
        <span className="truncate">{item.label}</span>
      </Link>
    </li>
  );
}
