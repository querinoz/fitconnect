"use client";

import { useId, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretLeft, CaretRight, Command, Sparkle } from "@phosphor-icons/react";
import type { UserRole } from "@/lib/auth";
import { useAuthStore } from "@/lib/auth-store";
import { useLanguage } from "@/lib/i18n-provider";
import { getAuthenticatedNavGroups, type MenuGroup } from "@/lib/shell/authenticated-ia";
import { usePersonaStore } from "@/lib/persona/store";
import { useShellStore } from "@/lib/shell/shell-store";
import { cn } from "@/lib/utils";
import { AuthenticatedNavGroups } from "./authenticated-nav-groups";

/**
 * Object-bounding-box silhouette. Wider at the caps, pinched at mid-height.
 * Shared by the clip-path plate and the SVG rim so the waist is one curve.
 */
/**
 * Stronger mid-waist pinch toward Curved Sidebar V2 (objectBoundingBox).
 * Still a CSS clip-path + SVG rim — not 3D liquid glass / mesh refraction.
 */
const RAIL_WAIST_PATH =
  "M 0.05 0.006 C 0.22 0 0.78 0 0.95 0.006 C 0.99 0.014 0.998 0.045 0.998 0.10 C 1 0.26 0.74 0.38 0.62 0.5 C 0.74 0.62 1 0.74 0.998 0.90 C 0.998 0.955 0.99 0.986 0.95 0.994 C 0.78 1 0.22 1 0.05 0.994 C 0.01 0.986 0.002 0.955 0.002 0.90 C 0 0.74 0.26 0.62 0.38 0.5 C 0.26 0.38 0 0.26 0.002 0.10 C 0.002 0.045 0.01 0.014 0.05 0.006 Z";

function splitRailGroups(groups: MenuGroup[]) {
  const system = groups.find((g) => g.id === "account");
  const main = groups.filter((g) => g.id !== "account");
  const persona = system?.items.find((i) => i.action === "open-persona");
  const accountItems = (system?.items ?? []).filter((i) => i.action !== "open-persona");
  const systemGroup: MenuGroup | null =
    system && accountItems.length
      ? { ...system, items: accountItems }
      : null;
  return { main, systemGroup, persona };
}

function initialsFromName(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Desktop sidebar for every feature this role can open.
 * Hidden below lg so the four-item dock stays the mobile primary IA.
 */
export function AuthenticatedSideRail({
  role,
  roleHome
}: {
  role: UserRole;
  roleHome: string;
}) {
  const pathname = usePathname() ?? "/";
  const { lang } = useLanguage();
  const groups = useMemo(() => getAuthenticatedNavGroups(lang, role), [lang, role]);
  const { main, systemGroup, persona } = useMemo(() => splitRailGroups(groups), [groups]);
  const sidebarCollapsed = useShellStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useShellStore((s) => s.toggleSidebar);
  const setCommandPaletteOpen = useShellStore((s) => s.setCommandPaletteOpen);
  const setPersonaOpen = usePersonaStore((s) => s.setOpen);
  const user = useAuthStore((s) => s.user);
  const clipId = `rail-waist-${useId().replace(/:/g, "")}`;

  const displayName = user?.name?.trim() || (role === "coach" ? "Coach" : "Athlete");
  const initials = initialsFromName(displayName);
  const profileHref = role === "coach" ? "/coach/profile" : "/profile";

  return (
    <aside
      data-testid="athlete-side-rail"
      data-glass="1"
      data-collapsed={sidebarCollapsed ? "true" : "false"}
      className="eos-side-rail eos-side-rail--curved relative hidden overflow-visible lg:sticky lg:top-0 lg:z-20 lg:my-4 lg:ml-7 lg:mr-3 lg:flex lg:h-[calc(100dvh-2rem)] lg:flex-col"
    >
      <svg className="pointer-events-none absolute h-px w-px" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d={RAIL_WAIST_PATH} />
          </clipPath>
        </defs>
      </svg>
      <div
        data-testid="athlete-side-rail-silhouette"
        aria-hidden="true"
        className="eos-side-rail__plate pointer-events-none absolute inset-0"
        style={{ clipPath: `url(#${clipId})` }}
      />
      <svg
        data-testid="athlete-side-rail-outline"
        className="eos-side-rail__rim pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d={RAIL_WAIST_PATH} fill="none" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-[10%]">
        {/* Identity */}
        <div
          data-testid="athlete-side-rail-identity"
          className={cn(
            "flex items-center border-b border-white/10 py-4",
            sidebarCollapsed ? "justify-center" : "gap-3"
          )}
        >
          <Link
            href={roleHome}
            aria-label="FitConnect home"
            title={displayName}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-eos-voltline/40 bg-eos-voltline/10 text-xs font-bold text-eos-voltline shadow-[inset_0_0_0_1px_rgba(200,255,0,0.12)]"
          >
            {initials}
          </Link>
          {!sidebarCollapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">{displayName}</p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-eos-voltline/70">
                {role === "admin" ? "Admin" : role === "coach" ? "Coach OS" : "Athlete OS"}
              </p>
            </div>
          ) : null}
        </div>

        {/* Persona + command near top */}
        <div
          data-testid="athlete-side-rail-ai"
          className={cn("flex gap-2 py-3", sidebarCollapsed ? "flex-col items-center" : "flex-col")}
        >
          {persona ? (
            <button
              type="button"
              data-testid="athlete-ia-persona"
              title={persona.label}
              aria-label={persona.label}
              onClick={() => setPersonaOpen(true)}
              className={cn(
                "inline-flex min-h-11 w-full items-center gap-2 rounded-full border border-eos-voltline/35 bg-eos-voltline/10 px-3 text-sm font-semibold text-eos-voltline transition-colors hover:bg-eos-voltline/20",
                sidebarCollapsed && "justify-center px-2"
              )}
            >
              <Sparkle size={18} weight="duotone" aria-hidden />
              <span className={cn(sidebarCollapsed && "sr-only")}>{persona.label}</span>
            </button>
          ) : null}
          <button
            type="button"
            data-testid="athlete-side-rail-command"
            title="Command palette"
            aria-label="Command palette"
            onClick={() => setCommandPaletteOpen(true)}
            className={cn(
              "inline-flex min-h-11 w-full items-center gap-2 rounded-full border border-white/12 bg-black/20 px-3 text-sm font-medium text-white/75 transition-colors hover:border-white/25 hover:text-white",
              sidebarCollapsed && "justify-center px-2"
            )}
          >
            <Command size={18} weight="bold" aria-hidden />
            <span className={cn(sidebarCollapsed && "sr-only")}>Command</span>
          </button>
        </div>

        <nav aria-label="Athlete destinations" className="min-h-0 flex-1 overflow-y-auto pb-2">
          <AuthenticatedNavGroups
            groups={main}
            pathname={pathname}
            collapsed={sidebarCollapsed}
          />
          {systemGroup ? (
            <div className="mt-2 border-t border-white/10 pt-1">
              <AuthenticatedNavGroups
                groups={[systemGroup]}
                pathname={pathname}
                collapsed={sidebarCollapsed}
              />
            </div>
          ) : null}
        </nav>

        {/* Account pin + collapse */}
        <div className="mt-auto border-t border-white/10 pb-3 pt-2">
          <div className={cn("flex gap-2", sidebarCollapsed ? "flex-col items-center" : "items-center")}>
            <Link
              href={profileHref}
              data-testid="athlete-side-rail-account"
              title="Profile"
              aria-label="Profile"
              className={cn(
                "inline-flex min-h-11 flex-1 items-center gap-2 rounded-[var(--eos-radius-control)] px-3 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white",
                sidebarCollapsed && "w-full flex-none justify-center px-2"
              )}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/15 text-[10px] font-bold text-eos-on-surface">
                {initials}
              </span>
              <span className={cn(sidebarCollapsed && "sr-only")}>Profile</span>
            </Link>
            <button
              type="button"
              data-testid="athlete-side-rail-collapse"
              aria-pressed={sidebarCollapsed}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => toggleSidebar()}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/12 text-white/70 hover:border-white/25 hover:text-white"
            >
              {sidebarCollapsed ? (
                <CaretRight size={16} weight="bold" aria-hidden />
              ) : (
                <CaretLeft size={16} weight="bold" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
