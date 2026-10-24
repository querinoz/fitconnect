"use client";

import { LayoutGrid } from "lucide-react";
import { zenithBarLabels } from "@/components/zenith/bar-labels";
import { useLanguage } from "@/lib/i18n-provider";
import { useShellStore } from "@/lib/shell/shell-store";

/** Opens the full menu sheet (former bottom-bar "Mais"; decision 30 moved it into Perfil). Mobile only. */
export function FullMenuButton() {
  const { lang } = useLanguage();
  const setOpen = useShellStore((s) => s.setFullMenuOpen);
  return (
    <button
      type="button"
      data-testid="profile-full-menu"
      aria-haspopup="dialog"
      aria-controls="athlete-mais-sheet"
      onClick={() => setOpen(true)}
      className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-eos-card border border-eos-outline bg-eos-carbon px-4 text-sm font-semibold text-eos-on-surface lg:hidden"
    >
      <LayoutGrid className="h-4 w-4 text-eos-voltline" aria-hidden />
      {zenithBarLabels(lang).menu}
    </button>
  );
}
