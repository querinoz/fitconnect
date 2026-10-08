"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { UserRole } from "@/lib/auth";
import { useLanguage, useLocale } from "@/lib/i18n-provider";
import {
  getShellNavItems,
  resolveActiveNavItem,
  routeOwnsScreenHeader,
  shellGreeting
} from "@/lib/shell/nav-config";
import { EliteFloatingNav } from "./elite-floating-nav";
import { EliteMobileDock } from "./elite-mobile-dock";
import { EliteRouteTransition } from "./elite-route-transition";
import { AuthenticatedSideRail } from "./authenticated-side-rail";
import { MobileMaisSheet } from "./mobile-mais-sheet";
import { ShellMain, ShellWorkspace } from "./elite-shell-layout";
import { StitchMobileChrome } from "@/components/mobile/stitch-mobile-chrome";
import { getEffectiveMotionDataset } from "@/lib/motion/should-reduce-motion";
import { PersonaFloatingButton, PersonaSheet, PersonaVideoOverlay } from "@/components/persona";
import { usePersonaStore } from "@/lib/persona/store";
import { ZenithAtmosphere } from "@/components/zenith/zenith-atmosphere";
import { ZenithBottomBar } from "@/components/zenith/zenith-bottom-bar";
import { zenithBarLabels } from "@/components/zenith/bar-labels";

const FALLBACK_AVATAR = "/brand/fitconnect-logo-192.png";


/**
 * Elite OS authenticated shell — side rail (desktop), floating nav, mobile dock.
 */
export function EliteAppShell({
  role,
  name,
  avatarUrl = FALLBACK_AVATAR,
  children
}: {
  role: UserRole;
  name: string;
  avatarUrl?: string;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const { mobileApp, dashboard } = useLocale();
  const { lang } = useLanguage();
  const setPersonaOpen = usePersonaStore((s) => s.setOpen);
  const [maisOpen, setMaisOpen] = useState(false);
  const athlete = role === "athlete";

  const items = useMemo(
    () => getShellNavItems(role, mobileApp.nav),
    [role, mobileApp.nav]
  );
  const activeTab = resolveActiveNavItem(pathname, items);
  const onHome =
    pathname === "/feed" ||
    pathname === "/dashboard" ||
    pathname === "/coach/dashboard";
  const roleHome = role === "coach" ? "/coach/dashboard" : "/feed";

  useEffect(() => {
    document.documentElement.dataset.motion = getEffectiveMotionDataset();
    document.documentElement.classList.add(
      "fc-mobile-shell-active",
      "eos-app-shell-active"
    );
    return () => {
      document.documentElement.classList.remove(
        "fc-mobile-shell-active",
        "eos-app-shell-active"
      );
    };
  }, []);

  return (
    <div className="eos-app-shell zn-shell relative flex min-h-dvh w-full max-w-full overflow-x-clip bg-eos-floor text-eos-on-surface pb-[calc(6.75rem+env(safe-area-inset-bottom))] lg:bg-eos-floor lg:pb-0">
      <ZenithAtmosphere />
      <AuthenticatedSideRail role={role} roleHome={roleHome} />

      <div className="eos-app-shell__workspace relative flex min-w-0 flex-1 flex-col lg:min-h-dvh">
        {routeOwnsScreenHeader(pathname) ? null : (
          <StitchMobileChrome role={role} name={name} avatarUrl={avatarUrl} />
        )}

        <div className="hidden lg:block">
          <EliteFloatingNav
            greeting={shellGreeting(dashboard.os)}
            name={name}
            avatarUrl={avatarUrl}
            tabLabel={onHome ? undefined : activeTab.label}
            roleLabel={
              role === "coach"
                ? mobileApp.header.coachEyebrow
                : mobileApp.header.athleteEyebrow
            }
            role={role}
          />
        </div>

        <ShellMain
          className="px-0 sm:px-0 lg:px-eos-gutter"
          data-zenith-owned={routeOwnsScreenHeader(pathname) ? "" : undefined}
        >
          <ShellWorkspace>
            <EliteRouteTransition>{children}</EliteRouteTransition>
          </ShellWorkspace>
        </ShellMain>

        {athlete ? (
          <>
            {/* Canva 02 bar (owner decision 1): Feed, Treino, Persona orb, Perfil, Mais. */}
            <ZenithBottomBar
              active={pathname}
              labels={zenithBarLabels(lang)}
              onOrb={() => setPersonaOpen(true)}
              onMore={() => setMaisOpen(true)}
              moreOpen={maisOpen}
            />
            <MobileMaisSheet role={role} open={maisOpen} onOpenChange={setMaisOpen} hideTrigger />
          </>
        ) : (
          <>
            <EliteMobileDock items={items} active={pathname} />
            <MobileMaisSheet role={role} />
          </>
        )}

        {/* Multimodal Persona AI Companion (Leo / Maya). On athlete mobile the bar orb opens it. */}
        <div className={athlete ? "hidden lg:block" : undefined}>
          <PersonaFloatingButton />
        </div>
        <PersonaSheet />
        <PersonaVideoOverlay />
      </div>
    </div>
  );
}

