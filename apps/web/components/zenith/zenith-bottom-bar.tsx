"use client";

import Link from "next/link";
import {
  Barbell,
  CalendarCheck,
  ChatsCircle,
  MapTrifold,
  Mountains,
  Newspaper,
  SquaresFour,
  User,
  UsersThree,
  type Icon
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export type ZenithBarLabels = {
  feed: string;
  train: string;
  trainA11y: string;
  map: string;
  ascend: string;
  profile: string;
  inbox: string;
  menu: string;
  more: string;
  orb: string;
  orbHint: string;
  dashboard: string;
  roster: string;
  sessions: string;
};

export type ZenithBarTab = {
  href: string;
  label: string;
  icon: Icon;
  match: string[];
  /** Centre primary action (TRAIN / coach Sessões): 56px, accessible label. */
  primary?: boolean;
  a11yLabel?: string;
};

/**
 * Zenith nav (owner decision 30, 2026-10-24; supersedes decision 28).
 * Athlete: Feed · Mapa · TRAIN (centre) · Ascend · Perfil. Coach: Painel · Plantel · Sessões (centre) · Mensagens · Perfil.
 * The full menu (former "Mais") lives in Perfil and in the desktop side rail.
 */
export function zenithBarTabs(variant: "athlete" | "coach", labels: ZenithBarLabels): ZenithBarTab[] {
  return variant === "coach"
    ? [
        { href: "/coach/dashboard", label: labels.dashboard, icon: SquaresFour, match: ["/coach/dashboard"] },
        { href: "/coach/roster", label: labels.roster, icon: UsersThree, match: ["/coach/roster", "/coach/athletes"] },
        { href: "/coach/sessions", label: labels.sessions, icon: CalendarCheck, match: ["/coach/sessions"], primary: true, a11yLabel: labels.sessions },
        { href: "/coach/inbox", label: labels.inbox, icon: ChatsCircle, match: ["/coach/inbox"] },
        { href: "/coach/profile", label: labels.profile, icon: User, match: ["/coach/profile", "/settings"] }
      ]
    : [
        { href: "/feed", label: labels.feed, icon: Newspaper, match: ["/feed", "/community"] },
        { href: "/map", label: labels.map, icon: MapTrifold, match: ["/map"] },
        { href: "/train", label: labels.train, icon: Barbell, match: ["/train"], primary: true, a11yLabel: labels.trainA11y },
        { href: "/ascend", label: labels.ascend, icon: Mountains, match: ["/ascend"] },
        { href: "/profile", label: labels.profile, icon: User, match: ["/profile", "/settings"] }
      ];
}

/**
 * Opaque bottom bar (#090F19 on #070B14, subtle top divider), 68px + safe area, small screens only.
 * No glass on the bar itself (decision 30: glass only on overlays/sheets).
 */
export function ZenithBottomBar({
  active,
  labels,
  variant = "athlete"
}: {
  active: string;
  labels: ZenithBarLabels;
  variant?: "athlete" | "coach";
  /** @deprecated decision 30 removed Mais from the bar; kept so older callers still compile. */
  onMore?: () => void;
  moreOpen?: boolean;
}) {
  const tabs = zenithBarTabs(variant, labels);
  return (
    <nav
      aria-label="Primary"
      data-testid="zenith-bottom-bar"
      data-zenith-nav="bar-v3"
      data-variant={variant}
      className="zn-bottom-bar fixed inset-x-0 bottom-0 z-50 lg:hidden"
    >
      <ul className="zn-bottom-bar__grid">
        {tabs.map((tab) => (
          <BarTab key={tab.href} tab={tab} active={active} />
        ))}
      </ul>
    </nav>
  );
}

function BarTab({ tab, active }: { tab: ZenithBarTab; active: string }) {
  const isActive = tab.match.some((m) => active === m || active.startsWith(`${m}/`));
  const IconCmp = tab.icon;
  if (tab.primary) {
    return (
      <li className="flex justify-center">
        <Link
          href={tab.href}
          aria-label={tab.a11yLabel ?? tab.label}
          aria-current={isActive ? "page" : undefined}
          data-testid="zenith-bar-primary"
          className={cn("zn-bar-train zn-pressable", isActive && "is-active")}
        >
          <span className="zn-bar-train__disc" aria-hidden>
            <IconCmp size={24} weight="bold" />
          </span>
          <span className="zn-bar-train__label" aria-hidden>
            {tab.label}
          </span>
        </Link>
      </li>
    );
  }
  return (
    <li className="flex justify-center">
      <Link
        href={tab.href}
        aria-label={tab.label}
        aria-current={isActive ? "page" : undefined}
        className={cn("zn-bar-tab zn-pressable", isActive && "is-active")}
      >
        <IconCmp size={22} weight={isActive ? "fill" : "regular"} aria-hidden />
        <span>{tab.label}</span>
      </Link>
    </li>
  );
}
