"use client";

import { useMemo } from "react";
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

  return (
    <aside
      data-testid="athlete-side-rail"
      data-glass="1"
      data-collapsed={sidebarCollapsed ? "true" : "false"}
      className="eos-side-rail eos-side-rail--curved hidden lg:sticky lg:top-0 lg:z-20 lg:my-3 lg:ml-3 lg:mr-1 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:flex-col lg:rounded-[2.5rem]"
    >
      <div
        className={cn(
          "flex items-center border-b border-eos-outline px-4 py-4",
          sidebarCollapsed ? "justify-center lg:px-3" : "gap-3"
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

      <nav aria-label="Athlete destinations" className="flex-1 overflow-y-auto px-2 py-2">
        <AuthenticatedNavGroups
          groups={groups}
          pathname={pathname}
          collapsed={sidebarCollapsed}
          onPersona={() => setPersonaOpen(true)}
        />
      </nav>
    </aside>
  );
}
