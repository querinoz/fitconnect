"use client";

import { useId, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { BrandLogo } from "@/components/brand/brand-logo";
import type { UserRole } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n-provider";
import { getAuthenticatedNavGroups } from "@/lib/shell/authenticated-ia";
import { usePersonaStore } from "@/lib/persona/store";
import { useShellStore } from "@/lib/shell/shell-store";
import { cn } from "@/lib/utils";
import { AuthenticatedNavGroups } from "./authenticated-nav-groups";

/**
 * Object-bounding-box silhouette. Wider at the caps, pinched at mid-height.
 * Shared by the clip-path plate and the SVG rim so the waist is one curve.
 */
const RAIL_WAIST_PATH =
  "M 0.07 0.01 C 0.26 0 0.74 0 0.93 0.01 C 0.982 0.018 0.995 0.055 0.995 0.12 C 0.998 0.30 0.84 0.40 0.76 0.5 C 0.84 0.60 0.998 0.70 0.995 0.88 C 0.995 0.945 0.982 0.982 0.93 0.99 C 0.74 1 0.26 1 0.07 0.99 C 0.018 0.982 0.005 0.945 0.005 0.88 C 0.002 0.70 0.16 0.60 0.24 0.5 C 0.16 0.40 0.002 0.30 0.005 0.12 C 0.005 0.055 0.018 0.018 0.07 0.01 Z";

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
  const sidebarCollapsed = useShellStore((s) => s.sidebarCollapsed);
  const setPersonaOpen = usePersonaStore((s) => s.setOpen);
  const clipId = `rail-waist-${useId().replace(/:/g, "")}`;

  return (
    <aside
      data-testid="athlete-side-rail"
      data-glass="1"
      data-collapsed={sidebarCollapsed ? "true" : "false"}
      className="eos-side-rail eos-side-rail--curved relative hidden overflow-visible lg:sticky lg:top-0 lg:z-20 lg:my-3 lg:ml-3 lg:mr-1 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:flex-col"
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
      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-[12%]">
        <div
          className={cn(
            "flex items-center border-b border-eos-outline py-4",
            sidebarCollapsed ? "justify-center" : "gap-3"
          )}
        >
          {sidebarCollapsed ? (
            <Link href={roleHome} aria-label="FitConnect home">
              <BrandLogo size={32} />
            </Link>
          ) : (
            <BrandLockup href={roleHome} layout="inline" logoSize={28} textSize={13} />
          )}
        </div>

        <nav aria-label="Athlete destinations" className="min-h-0 flex-1 overflow-y-auto py-2">
          <AuthenticatedNavGroups
            groups={groups}
            pathname={pathname}
            collapsed={sidebarCollapsed}
            onPersona={() => setPersonaOpen(true)}
          />
        </nav>
      </div>
    </aside>
  );
}
