"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { GlassSurface } from "@/components/ui-glass/glass-surface";
import { LiquidLoader } from "@/components/ui-glass/liquid-loader";
import { fetchIdentityMe } from "@/lib/identity/client";
import { useLanguage } from "@/lib/i18n-provider";
import type { Lang } from "@/lib/i18n/types";

export type CoachGateState = "checking" | "allowed" | "denied" | "error";

const CHECK_TIMEOUT_MS = 6000;

const COPY: Record<Lang, { checking: string; denied: string; error: string; retry: string; back: string }> = {
  pt: {
    checking: "A verificar acesso de coach",
    denied: "A abrir o perfil de coach",
    error: "Não foi possível confirmar o acesso de coach.",
    retry: "Tentar outra vez",
    back: "Voltar às conquistas"
  },
  en: {
    checking: "Checking coach access",
    denied: "Opening the coach profile",
    error: "Coach access could not be confirmed.",
    retry: "Try again",
    back: "Back to achievements"
  },
  es: {
    checking: "Comprobando acceso de coach",
    denied: "Abriendo el perfil de coach",
    error: "No se pudo confirmar el acceso de coach.",
    retry: "Reintentar",
    back: "Volver a logros"
  },
  fr: {
    checking: "Vérification de l'accès coach",
    denied: "Ouverture du profil coach",
    error: "L'accès coach n'a pas pu être confirmé.",
    retry: "Réessayer",
    back: "Retour aux succès"
  },
  de: {
    checking: "Coach-Zugang wird geprüft",
    denied: "Coach-Profil wird geöffnet",
    error: "Coach-Zugang konnte nicht bestätigt werden.",
    retry: "Erneut versuchen",
    back: "Zurück zu Erfolgen"
  },
  it: {
    checking: "Verifica accesso coach",
    denied: "Apertura del profilo coach",
    error: "Impossibile confermare l'accesso coach.",
    retry: "Riprova",
    back: "Torna ai traguardi"
  }
};

/** Pure decision used by the gate (and its tests): server entitlement or server admin flag only. */
export function coachGateDecision(me: { admin?: boolean; coach?: { entitled?: boolean } | null } | null): Exclude<CoachGateState, "checking" | "error"> {
  if (!me) return "denied";
  return me.admin === true || me.coach?.entitled === true ? "allowed" : "denied";
}

/** Coach layout must never block athlete routes such as /achievements. */
export function coachGateApplies(pathname: string): boolean {
  return pathname === "/coach" || pathname.startsWith("/coach/");
}

/**
 * Coach surfaces render only after the server confirms a live coach entitlement (or admin).
 * Local role state (store, storage, URL) is never enough — an Athlete opening /coach/* directly
 * is sent to Profile → Become a Coach. Every coach API also re-checks server-side.
 * A hung identity read becomes an error, not an infinite spinner.
 */
export function CoachGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { lang } = useLanguage();
  const copy = COPY[lang] ?? COPY.en;
  const applies = coachGateApplies(pathname);
  const [state, setState] = useState<CoachGateState>("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!applies) return;
    let cancelled = false;
    setState("checking");
    const timer = window.setTimeout(() => {
      if (!cancelled) setState((current) => (current === "checking" ? "error" : current));
    }, CHECK_TIMEOUT_MS);
    void fetchIdentityMe()
      .then((me) => {
        if (cancelled) return;
        const next = coachGateDecision(me);
        setState(next);
        if (next === "denied") router.replace("/profile/coach");
      })
      .catch(() => {
        if (cancelled) return;
        setState("error");
      });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [applies, attempt, router]);

  if (!applies) return <>{children}</>;
  if (state === "allowed") return <>{children}</>;

  if (state === "error") {
    return (
      <GlassSurface className="mx-auto my-16 max-w-md space-y-4 p-6" role="alert" data-testid="coach-gate-error">
        <p className="text-base font-semibold text-eos-on-surface">{copy.error}</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="zenith-btn-primary"
            onClick={() => setAttempt((value) => value + 1)}
          >
            {copy.retry}
          </button>
          <Link href="/achievements" className="zenith-section-action">
            {copy.back}
          </Link>
        </div>
      </GlassSurface>
    );
  }

  return (
    <div className="flex min-h-[40vh] items-center justify-center" data-testid="coach-gate-status">
      <LiquidLoader label={state === "denied" ? copy.denied : copy.checking} size="lg" />
    </div>
  );
}
