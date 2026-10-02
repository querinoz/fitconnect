"use client";

import type { ReactNode } from "react";
import { SkipLink } from "@/components/skip-link";
import type { Lang } from "@/lib/i18n";
import { LanguageProvider } from "@/lib/i18n-provider";

/**
 * The app's language context (and the app-wide skip link that reads it). Loaded by `Providers`
 * for every route except the marketing landing, which is rendered per language on the server and
 * never downloads the app dictionaries (lib/i18n/locales/*).
 */
export function AppLanguageShell({ children, initialLang }: { children: ReactNode; initialLang?: Lang }) {
  return (
    <LanguageProvider initialLang={initialLang}>
      <SkipLink />
      {children}
    </LanguageProvider>
  );
}
