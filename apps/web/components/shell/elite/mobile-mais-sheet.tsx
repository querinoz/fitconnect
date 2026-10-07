"use client";

import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, X } from "lucide-react";
import { usePathname } from "next/navigation";
import type { UserRole } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n-provider";
import {
  MAIS_TRIGGER_LABEL,
  athleteIaCopy,
  getAuthenticatedNavGroups
} from "@/lib/shell/authenticated-ia";
import { usePersonaStore } from "@/lib/persona/store";
import { AuthenticatedNavGroups } from "./authenticated-nav-groups";

/**
 * Mobile Mais sheet. Sits beside the dock; it does not replace it
 * and it is not a fifth parity tab.
 */
export function MobileMaisSheet({ role }: { role: UserRole }) {
  const pathname = usePathname() ?? "/";
  const { lang } = useLanguage();
  const groups = useMemo(() => getAuthenticatedNavGroups(lang, role), [lang, role]);
  const copy = athleteIaCopy(lang);
  const setPersonaOpen = usePersonaStore((s) => s.setOpen);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        data-testid="athlete-mais-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="athlete-mais-sheet"
        className="fixed left-3 z-[60] inline-flex items-center gap-1.5 rounded-full border border-eos-outline bg-eos-carbon/95 px-3 py-2 text-xs font-semibold text-eos-on-surface shadow-[0_8px_24px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl lg:hidden"
        style={{ bottom: "calc(5.5rem + env(safe-area-inset-bottom))" }}
        onClick={() => setOpen(true)}
      >
        <LayoutGrid className="h-3.5 w-3.5 text-eos-voltline" aria-hidden />
        {MAIS_TRIGGER_LABEL}
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label={copy.close}
            className="absolute inset-0 bg-eos-floor/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div
            id="athlete-mais-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={copy.sheetTitle}
            data-testid="athlete-mais-sheet"
            className="absolute inset-x-0 flex max-h-[min(32rem,70dvh)] flex-col overflow-hidden rounded-t-[var(--eos-radius-modal)] border border-eos-outline bg-eos-carbon shadow-[0_-16px_48px_-24px_rgba(0,0,0,0.7)]"
            style={{ bottom: "calc(4.75rem + env(safe-area-inset-bottom))" }}
          >
            <div className="flex items-center justify-between border-b border-eos-outline px-4 py-3">
              <h2 className="text-sm font-semibold text-eos-on-surface">{copy.sheetTitle}</h2>
              <button
                type="button"
                aria-label={copy.close}
                className="grid h-9 w-9 place-items-center rounded-full text-eos-on-surface-muted hover:bg-white/5 hover:text-eos-on-surface"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <nav aria-label={copy.sheetTitle} className="overflow-y-auto px-2 pb-4">
              <AuthenticatedNavGroups
                groups={groups}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
                onPersona={() => setPersonaOpen(true)}
              />
            </nav>
          </div>
        </div>
      ) : null}
    </>
  );
}
