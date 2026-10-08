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
import { zenithBarLabels, zenithRadialLabels } from "@/components/zenith/bar-labels";
import { ZenithRadialMenu } from "@/components/zenith/zenith-radial-menu";
import { toZenithOrbState } from "@/components/zenith/zenith-orb";
import { ZenithPersonaButton, personaHiddenOn } from "@/components/zenith/zenith-persona-button";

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
  const persona = usePersonaStore((s) => s.persona);
  const orbState = usePersonaStore((s) => s.orbState);
  const [maisOpen, setMaisOpen] = useState(false);
  const [radialOpen, setRadialOpen] = useState(false);
  // Admin opens athlete surfaces (feed, train, map, ascend), so it gets the athlete bar.
  const athlete = role !== "coach";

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
    <div className={`eos-app-shell zn-shell relative flex min-h-dvh w-full max-w-full overflow-x-clip bg-eos-floor text-eos-on-surface ${pathname.startsWith("/map") ? "pb-[calc(4.5rem+env(safe-area-inset-bottom))]" : "pb-[calc(8.5rem+env(safe-area-inset-bottom))]"} lg:bg-eos-floor lg:pb-0`}>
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

        {/* Bar v2 (owner decision 28, supersedes the Canva 02 centre orb) on small screens.
            Athlete: Feed, Treino, Mapa, Perfil, Mais. Coach: Painel, Plantel, Sessões, Perfil, Mais. */}
        <ZenithBottomBar
          active={pathname}
          labels={zenithBarLabels(lang)}
          onMore={() => setMaisOpen(true)}
          moreOpen={maisOpen}
          variant={athlete ? "athlete" : "coach"}
        />
        {/* Floating Persona above the bar, bottom-right. Hidden where it would cover a primary
            CTA (/map spot sheet, /train start buttons) and while a sheet is open. */}
        {!(athlete && personaHiddenOn(pathname)) && !maisOpen && !radialOpen ? (
          <ZenithPersonaButton
            label={athlete ? zenithBarLabels(lang).orb : zenithRadialLabels(lang).orb}
            hint={zenithBarLabels(lang).orbHint}
            onPress={athlete ? () => setRadialOpen(true) : () => setPersonaOpen(true)}
            onLongPress={() => setPersonaOpen(true)}
            face={persona}
            state={toZenithOrbState(orbState)}
          />
        ) : null}
        {/* Persona radial shortcuts (athlete): tap the floating Persona. */}
        <ZenithRadialMenu
          open={radialOpen}
          labels={zenithRadialLabels(lang)}
          onClose={() => setRadialOpen(false)}
          onOrb={() => setPersonaOpen(true)}
          face={persona}
        />
        <MobileMaisSheet role={role} open={maisOpen} onOpenChange={setMaisOpen} hideTrigger />

        {/* Multimodal Persona AI Companion (Leo / Maya). On mobile the bar orb opens it. */}
        <div className="hidden lg:block">
          <PersonaFloatingButton />
        </div>
        <PersonaSheet />
        <PersonaVideoOverlay />
      </div>
    </div>
  );
}

