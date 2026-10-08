"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Barbell,
  CalendarCheck,
  DotsThree,
  MapTrifold,
  Newspaper,
  SquaresFour,
  User,
  UsersThree,
  type Icon
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useZenithReducedMotion } from "./motion";

export type ZenithBarLabels = {
  feed: string;
  train: string;
  map: string;
  profile: string;
  more: string;
  orb: string;
  orbHint: string;
  dashboard: string;
  roster: string;
  sessions: string;
};

type Tab = { href: string; label: string; icon: Icon; match: string[]; testId?: string };

/** Bar v2 tabs (owner decision 28): athlete Feed, Treino, Mapa, Perfil + Mais; coach Painel, Plantel, Sessões, Perfil + Mais. */
export function zenithBarTabs(variant: "athlete" | "coach", labels: ZenithBarLabels): Tab[] {
  return variant === "coach"
    ? [
        { href: "/coach/dashboard", label: labels.dashboard, icon: SquaresFour, match: ["/coach/dashboard"] },
        { href: "/coach/roster", label: labels.roster, icon: UsersThree, match: ["/coach/roster", "/coach/athletes"] },
        { href: "/coach/sessions", label: labels.sessions, icon: CalendarCheck, match: ["/coach/sessions"] },
        { href: "/coach/profile", label: labels.profile, icon: User, match: ["/coach/profile", "/settings"] }
      ]
    : [
        { href: "/feed", label: labels.feed, icon: Newspaper, match: ["/feed", "/community"] },
        { href: "/train", label: labels.train, icon: Barbell, match: ["/train"] },
        { href: "/map", label: labels.map, icon: MapTrifold, match: ["/map"] },
        { href: "/profile", label: labels.profile, icon: User, match: ["/profile", "/settings"] }
      ];
}

/**
 * Bar v2 (owner decision 28, 2026-10-08 18:40 PT; supersedes the Canva 02 centre orb):
 * a floating frosted pill (backdrop-filter with a solid fallback) with soft neumorphic depth,
 * small screens only (owner decision 19). The active item sits on a raised, embossed pill with a
 * Voltline accent. The Persona is ZenithPersonaButton, floating above the bar's right end.
 * Mais opens the full menu sheet (same list as the side rail).
 */
export function ZenithBottomBar({
  active,
  labels,
  onMore,
  moreOpen = false,
  variant = "athlete"
}: {
  active: string;
  labels: ZenithBarLabels;
  onMore: () => void;
  moreOpen?: boolean;
  variant?: "athlete" | "coach";
}) {
  const tabs = zenithBarTabs(variant, labels);
  return (
    <nav
      aria-label="Primary"
      data-testid="zenith-bottom-bar"
      data-zenith-nav="bar-v2"
      data-variant={variant}
      className="zn-bottom-bar fixed inset-x-0 bottom-0 z-50 lg:hidden"
    >
      <div className="zn-bottom-bar__glass">
        <ul className="zn-bottom-bar__grid">
          {tabs.map((tab) => (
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
              {moreOpen ? <span className="zn-bar-tab__raised" aria-hidden /> : null}
              <DotsThree size={22} weight={moreOpen ? "fill" : "bold"} aria-hidden />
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
            className="zn-bar-tab__raised"
            transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.8 }}
            aria-hidden
          />
        ) : null}
        <IconCmp size={22} weight={isActive ? "fill" : "regular"} aria-hidden />
        <span>{tab.label}</span>
      </Link>
    </li>
  );
}
