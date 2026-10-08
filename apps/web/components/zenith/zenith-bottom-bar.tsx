"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Barbell, DotsThree, Newspaper, SquaresFour, User, UsersThree, type Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { ZenithOrb } from "./zenith-orb";
import { useZenithReducedMotion } from "./motion";

export type ZenithBarLabels = {
  feed: string;
  train: string;
  profile: string;
  more: string;
  orb: string;
  dashboard: string;
  roster: string;
};

type Tab = { href: string; label: string; icon: Icon; match: string[] };

/**
 * Canva 02 bottom bar (owner decision 1): Feed, Treino, [Persona orb], Perfil, Mais.
 * Floating glass, small screens only (owner decision 19); desktop keeps the side rail.
 * The orb opens the Persona; Mais opens the full menu sheet (same list as the side rail).
 */
export function ZenithBottomBar({
  active,
  labels,
  onOrb,
  onMore,
  moreOpen = false,
  variant = "athlete"
}: {
  active: string;
  labels: ZenithBarLabels;
  onOrb: () => void;
  onMore: () => void;
  moreOpen?: boolean;
  /** Coach gets the same glass bar with its own destinations (no floating Mais pill or orb). */
  variant?: "athlete" | "coach";
}) {
  const left: Tab[] =
    variant === "coach"
      ? [
          { href: "/coach/dashboard", label: labels.dashboard, icon: SquaresFour, match: ["/coach/dashboard"] },
          { href: "/coach/roster", label: labels.roster, icon: UsersThree, match: ["/coach/roster", "/coach/athletes"] }
        ]
      : [
          { href: "/feed", label: labels.feed, icon: Newspaper, match: ["/feed", "/community"] },
          { href: "/train", label: labels.train, icon: Barbell, match: ["/train"] }
        ];
  const right: Tab[] =
    variant === "coach"
      ? [{ href: "/coach/profile", label: labels.profile, icon: User, match: ["/coach/profile", "/settings"] }]
      : [{ href: "/profile", label: labels.profile, icon: User, match: ["/profile", "/settings"] }];
  return (
    <nav
      aria-label="Primary"
      data-testid="zenith-bottom-bar"
      data-zenith-nav="canva-02"
      data-variant={variant}
      className="zn-bottom-bar fixed inset-x-0 bottom-0 z-50 lg:hidden"
    >
      <div className="zn-bottom-bar__glass">
        <ul className="grid h-full grid-cols-5 items-center">
          {left.map((tab) => (
            <BarTab key={tab.href} tab={tab} active={active} />
          ))}
          <li className="flex justify-center">
            <button
              type="button"
              onClick={onOrb}
              aria-label={labels.orb}
              data-testid="zenith-orb-button"
              className="zn-bottom-bar__orb zn-pressable"
            >
              <ZenithOrb size={60} />
            </button>
          </li>
          {right.map((tab) => (
            <BarTab key={tab.href} tab={tab} active={active} />
          ))}
          <li className="flex justify-center">
            <button
              type="button"
              onClick={onMore}
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              aria-controls="athlete-mais-sheet"
              data-testid="athlete-mais-trigger"
              className={cn("zn-bar-tab zn-pressable", moreOpen && "is-active")}
            >
              <DotsThree size={24} weight="bold" aria-hidden />
              <span>{labels.more}</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

function BarTab({ tab, active }: { tab: Tab; active: string }) {
  const reduced = useZenithReducedMotion();
  const isActive = tab.match.some((m) => active === m || active.startsWith(`${m}/`));
  const IconCmp = tab.icon;
  return (
    <li className="flex justify-center">
      <Link
        href={tab.href}
        aria-label={tab.label}
        aria-current={isActive ? "page" : undefined}
        className={cn("zn-bar-tab zn-pressable", isActive && "is-active")}
      >
        {isActive ? (
          <motion.span
            layoutId={reduced ? undefined : "zn-bar-active"}
            className="zn-bar-tab__glow"
            transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
            aria-hidden
          />
        ) : null}
        <IconCmp size={24} weight={isActive ? "fill" : "regular"} aria-hidden />
        <span>{tab.label}</span>
      </Link>
    </li>
  );
}
