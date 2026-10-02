"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Globe } from "lucide-react";
import { LANGS, type Lang } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n-provider";
import { cn } from "@/lib/utils";
import { FlagSquare } from "@/components/flag-square";

export function LangPicker({ compact = false }: { compact?: boolean }) {
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const current = LANGS.find((l) => l.code === lang) ?? LANGS[0];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t("common", "languageMenu")} — ${current.label}`}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border border-ink-800 bg-ink-900/40 text-ink-200 hover:text-ink-50 hover:border-ink-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60",
          compact ? "h-9 px-2.5 text-xs" : "h-9 px-3 text-sm"
        )}
      >
        <FlagSquare code={current.flag} className="h-4 w-4" />
        <span className="hidden sm:inline tabular-nums">
          {current.code.toUpperCase()}
        </span>
        <Globe className="h-3.5 w-3.5 text-ink-500 sm:hidden" />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t("common", "selectLanguage")}
          className="absolute right-0 top-full mt-2 w-48 rounded-2xl border border-ink-800 bg-ink-950/95 backdrop-blur-xl shadow-elevated p-1.5 z-50"
        >
          {LANGS.map((l) => {
            const selected = l.code === lang;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    setLang(l.code as Lang);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60",
                    selected
                      ? "bg-brand-500/15 text-ink-50"
                      : "text-ink-200 hover:bg-ink-800/60"
                  )}
                >
                  <FlagSquare code={l.flag} className="h-5 w-5" />
                  <span className="flex-1">{l.native}</span>
                  {selected && <Check className="h-4 w-4 text-brand-300" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
