"use client";

import { useT } from "@/lib/i18n-provider";

export function SkipLink() {
  const t = useT();
  return (
    <a
      href="#main"
      className="skip-link sr-only focus:not-sr-only focus-visible:not-sr-only focus:fixed focus-visible:fixed focus:left-4 focus-visible:left-4 focus:top-4 focus-visible:top-4 focus:z-[100] focus-visible:z-[100] focus:inline-flex focus-visible:inline-flex focus:min-h-11 focus-visible:min-h-11 focus:items-center focus-visible:items-center focus:rounded-xl focus-visible:rounded-xl focus:bg-eos-carbon focus-visible:bg-eos-carbon focus:px-4 focus-visible:px-4 focus:py-2.5 focus-visible:py-2.5 focus:text-sm focus-visible:text-sm focus:font-semibold focus-visible:font-semibold focus:text-eos-on-surface focus-visible:text-eos-on-surface focus:ring-2 focus-visible:ring-2 focus:ring-[#C8FF00]/80 focus-visible:ring-[#C8FF00]/80 focus:outline-none focus-visible:outline-none"
    >
      {t("common", "skipToContent")}
    </a>
  );
}
