"use client";

import Image from "next/image";
import { Bell, Menu, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { EliteChip } from "@/components/elite-os";
import type { UserRole } from "@/lib/auth";
import { useLocale, useT } from "@/lib/i18n-provider";
import { useShellStore } from "@/lib/shell/shell-store";
import { cn } from "@/lib/utils";

export function EliteFloatingNav({
  greeting,
  name,
  avatarUrl,
  tabLabel,
  roleLabel,
  role
}: {
  greeting: string;
  name: string;
  avatarUrl: string;
  tabLabel?: string;
  roleLabel?: string;
  role: UserRole;
}) {
  const t = useT();
  const { commandPalette } = useLocale();
  const { sidebarCollapsed, toggleSidebar, mobileNavOpen, setMobileNavOpen, setCommandPaletteOpen, setNotificationsOpen } =
    useShellStore();

  return (
    <header className="eos-floating-nav sticky top-0 z-30 shrink-0">
      <div className="px-3 pt-[calc(env(safe-area-inset-top)+12px)] pb-3 sm:px-4 lg:px-eos-gutter">
        {/* Decision 30: persistent chrome is opaque (glass only on overlays/sheets). */}
        <div
          data-zenith-chrome="opaque"
          className="rounded-[var(--eos-radius-modal)] border border-[#1A293B] zn-glass-fill px-3 py-2.5 sm:px-4"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="hidden h-9 w-9 place-items-center rounded-[var(--eos-radius-nested)] text-eos-on-surface-muted transition hover:bg-white/8 hover:text-eos-on-surface lg:grid"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleSidebar}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" />
              )}
            </button>

            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-[var(--eos-radius-nested)] text-eos-on-surface-muted transition hover:bg-white/8 hover:text-eos-on-surface lg:hidden"
              aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>

            <BrandLockup
              href={role === "coach" ? "/coach/dashboard" : "/dashboard"}
              layout="inline"
              logoSize={24}
              textSize={12}
              className="hidden shrink-0 sm:flex lg:hidden"
            />

            <div className="min-w-0 flex-1">
              {roleLabel ? (
                <EliteChip
                  tone={role === "coach" ? "performance" : "telemetry"}
                  className="mb-1 px-2 py-0 text-[9px]"
                  as="span"
                >
                  {roleLabel}
                </EliteChip>
              ) : null}
              {tabLabel ? (
                <>
                  <p className="eos-label-caps text-eos-voltline">{tabLabel}</p>
                  <p className="truncate text-sm font-semibold text-eos-on-surface">
                    {name}
                  </p>
                </>
              ) : (
                <>
                  <p className="eos-label-caps">{greeting}</p>
                  <p className="truncate text-sm font-semibold text-eos-on-surface">
                    {name}
                  </p>
                </>
              )}
            </div>

            <div className="hidden items-center gap-1 lg:flex">
              <button
                type="button"
                className="grid size-11 place-items-center rounded-full text-eos-on-surface-muted hover:text-eos-on-surface"
                aria-label={commandPalette.placeholder}
                onClick={() => setCommandPaletteOpen(true)}
              >
                <Search className="h-[18px] w-[18px]" aria-hidden />
              </button>
              <button
                type="button"
                className="grid size-11 place-items-center rounded-full text-eos-on-surface-muted hover:text-eos-on-surface"
                aria-label={t("zenith", "notifications")}
                data-testid="open-notification-center"
                onClick={() => setNotificationsOpen(true)}
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden />
              </button>
            </div>

            <Image
              src={avatarUrl}
              alt=""
              width={36}
              height={36}
              className={cn(
                "h-9 w-9 shrink-0 rounded-full border border-eos-outline object-cover",
                role === "coach" ? "ring-1 ring-eos-performance/30" : "ring-1 ring-eos-telemetry/30"
              )}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
