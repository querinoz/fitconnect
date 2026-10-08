"use client";

import { useId, useRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Barbell, DotsThree, Newspaper, SquaresFour, User, UsersThree, type Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { ZenithOrb, type ZenithOrbState, type ZenithPersonaFace } from "./zenith-orb";
import { useZenithReducedMotion } from "./motion";

export type ZenithBarLabels = {
  feed: string;
  train: string;
  profile: string;
  more: string;
  orb: string;
  orbHint: string;
  dashboard: string;
  roster: string;
};

type Tab = { href: string; label: string; icon: Icon; match: string[] };

/** Long-press threshold for the orb (opens the Canva 02 radial shortcuts). */
export const ORB_LONG_PRESS_MS = 450;

/**
 * Canva 02 bottom bar (owner decision 1): Feed, Treino, [Persona orb], Perfil, Mais.
 * Full-width dark bar with a 1px top hairline, small screens only (owner decision 19); desktop keeps
 * the side rail. Tap the 56px orb to open the Persona; long-press (or the context-menu key) opens
 * the radial shortcuts. Mais opens the full menu sheet (same list as the side rail).
 */
export function ZenithBottomBar({
  active,
  labels,
  onOrb,
  onOrbLongPress,
  onMore,
  moreOpen = false,
  variant = "athlete",
  orbState = "idle",
  face = "leo"
}: {
  active: string;
  labels: ZenithBarLabels;
  onOrb: () => void;
  onOrbLongPress?: () => void;
  onMore: () => void;
  orbState?: ZenithOrbState;
  face?: ZenithPersonaFace;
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
  const hintId = useId();
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longFired = useRef(false);
  const clearPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };
  const openRadial = () => {
    longFired.current = true;
    clearPress();
    onOrbLongPress?.();
  };
  return (
    <nav
      aria-label="Primary"
      data-testid="zenith-bottom-bar"
      data-zenith-nav="canva-02"
      data-variant={variant}
      className="zn-bottom-bar fixed inset-x-0 bottom-0 z-50 lg:hidden"
    >
      <div className="zn-bottom-bar__glass">
        <ul className="zn-bottom-bar__grid">
          {left.map((tab) => (
            <BarTab key={tab.href} tab={tab} active={active} />
          ))}
          <li aria-hidden className="zn-bottom-bar__orb-slot" />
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
              <DotsThree size={22} weight={moreOpen ? "fill" : "bold"} aria-hidden />
              <span>{labels.more}</span>
            </button>
          </li>
        </ul>
        <button
          type="button"
          aria-label={labels.orb}
          aria-describedby={onOrbLongPress ? hintId : undefined}
          aria-keyshortcuts={onOrbLongPress ? "Shift+F10" : undefined}
          data-testid="zenith-orb-button"
          className="zn-bottom-bar__orb zn-pressable"
          onPointerDown={() => {
            longFired.current = false;
            if (!onOrbLongPress) return;
            clearPress();
            pressTimer.current = setTimeout(openRadial, ORB_LONG_PRESS_MS);
          }}
          onPointerUp={clearPress}
          onPointerLeave={clearPress}
          onPointerCancel={clearPress}
          onContextMenu={(e) => {
            if (!onOrbLongPress) return;
            e.preventDefault();
            openRadial();
          }}
          onKeyDown={(e) => {
            if (onOrbLongPress && (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10"))) {
              e.preventDefault();
              openRadial();
            }
          }}
          onClick={() => {
            if (longFired.current) {
              longFired.current = false;
              return;
            }
            onOrb();
          }}
        >
          <ZenithOrb size={56} state={orbState} face={face} />
        </button>
        {onOrbLongPress ? (
          <span id={hintId} className="sr-only">
            {labels.orbHint}
          </span>
        ) : null}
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
        <IconCmp size={22} weight={isActive ? "fill" : "regular"} aria-hidden />
        <span>{tab.label}</span>
      </Link>
    </li>
  );
}
