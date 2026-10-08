"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n-provider";
import { systemPagesCopy } from "@/lib/i18n/system-pages-copy";

export default function NotFound() {
  const { lang } = useLanguage();
  const copy = systemPagesCopy(lang);
  return (
    <main className="min-h-[60vh] grid place-items-center p-6" data-testid="not-found-page">
      <div className="zn-glass max-w-md w-full rounded-2xl p-8 text-center space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--zn-text-muted,#9aa3b2)]">
          {copy.notFoundCode}
        </p>
        <h1 className="font-display text-2xl font-bold">{copy.notFoundTitle}</h1>
        <p className="text-sm text-[var(--zn-text-muted,#9aa3b2)]">{copy.notFoundBody}</p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link href="/" className="zn-pressable rounded-full bg-[#C8FF00] px-5 py-2 text-sm font-semibold text-[#070B14]">
            {copy.goHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
