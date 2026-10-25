"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useLanguage } from "@/lib/i18n-provider";
import { useAuthStore } from "@/lib/auth-store";
import { dashboardPathForRole } from "@/lib/auth";
import type { Lang } from "@/lib/i18n";

type Copy = { title: string; body: string; retry: string; home: string; loading: string; ref: string };

/** Route boundary copy, 6 languages (pt-PT default). Never shows raw error messages (no internals leak). */
export const ROUTE_BOUNDARY_COPY: Record<Lang, Copy> = {
  pt: { title: "Não foi possível carregar este ecrã", body: "Algo falhou do nosso lado. Os teus dados não foram alterados.", retry: "Tentar novamente", home: "Voltar ao início", loading: "A carregar…", ref: "Referência" },
  en: { title: "This screen couldn't load", body: "Something went wrong on our side. Your data was not changed.", retry: "Try again", home: "Back to home", loading: "Loading…", ref: "Reference" },
  es: { title: "No se pudo cargar esta pantalla", body: "Algo falló de nuestro lado. Tus datos no se modificaron.", retry: "Reintentar", home: "Volver al inicio", loading: "Cargando…", ref: "Referencia" },
  fr: { title: "Impossible de charger cet écran", body: "Un problème est survenu de notre côté. Vos données n'ont pas été modifiées.", retry: "Réessayer", home: "Retour à l'accueil", loading: "Chargement…", ref: "Référence" },
  de: { title: "Dieser Bildschirm konnte nicht geladen werden", body: "Bei uns ist etwas schiefgelaufen. Deine Daten wurden nicht geändert.", retry: "Erneut versuchen", home: "Zur Startseite", loading: "Wird geladen…", ref: "Referenz" },
  it: { title: "Impossibile caricare questa schermata", body: "Qualcosa è andato storto da parte nostra. I tuoi dati non sono stati modificati.", retry: "Riprova", home: "Torna all'inizio", loading: "Caricamento…", ref: "Riferimento" }
};

export function routeBoundaryCopy(lang: Lang): Copy {
  return ROUTE_BOUNDARY_COPY[lang] ?? ROUTE_BOUNDARY_COPY.pt;
}

export function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { lang } = useLanguage();
  const copy = routeBoundaryCopy(lang);
  const role = useAuthStore((s) => s.user?.role);
  const home = role ? dashboardPathForRole(role) : "/";
  useEffect(() => {
    console.error("[route-error]", error.digest ?? "no-digest");
  }, [error]);
  return (
    <div role="alert" data-testid="route-error" className="mx-auto max-w-lg space-y-4 px-6 py-16 text-center">
      <h1 className="text-xl font-bold text-eos-on-surface">{copy.title}</h1>
      <p className="text-sm text-eos-on-surface-muted">{copy.body}</p>
      {error.digest ? (
        <p className="text-xs text-eos-on-surface-muted">
          {copy.ref}: <code>{error.digest}</code>
        </p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => reset()} className="min-h-11 rounded-eos-card bg-eos-voltline px-4 text-sm font-semibold text-[#070B14]">
          {copy.retry}
        </button>
        <Link href={home} className="inline-flex min-h-11 items-center rounded-eos-card border border-eos-outline px-4 text-sm font-semibold text-eos-on-surface">
          {copy.home}
        </Link>
      </div>
    </div>
  );
}

/** In-shell loading state: keeps the nav visible (no fullscreen takeover), skeleton cards at radius 16. */
export function RouteLoading() {
  const { lang } = useLanguage();
  return (
    <div role="status" aria-live="polite" data-testid="route-loading" className="mx-auto w-full max-w-2xl space-y-3 px-4 py-6">
      <span className="sr-only">{routeBoundaryCopy(lang).loading}</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-28 animate-pulse rounded-eos-card zn-glass-fill motion-reduce:animate-none" aria-hidden />
      ))}
    </div>
  );
}
