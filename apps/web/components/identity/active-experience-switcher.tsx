"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BentoCard, EliteButton } from "@/components/elite-os";
import { dashboardPathForRole, type UserRole } from "@/lib/auth";
import { useAuthStore } from "@/lib/auth-store";
import { fetchIdentityMe, persistActiveMode } from "@/lib/identity/client";
import { useLanguage, useT } from "@/lib/i18n-provider";

const SW = {
  pt: { label: "EXPERIÊNCIA ATUAL", aria: "Experiência atual", note: "A mesma conta e a mesma sessão: só muda o contexto.", athlete: "Atleta", athleteSub: "Treino, recuperação, performance e dados de saúde", coach: "Coach", coachSub: "Atletas, programas, sessões e análises", toAthlete: "A mudar para Atleta…", toCoach: "A mudar para Coach…", error: "Não foi possível mudar de experiência. Tenta novamente." },
  en: { label: "CURRENT EXPERIENCE", aria: "Current experience", note: "Same account · same session · switch context only", athlete: "Athlete", athleteSub: "Training, recovery, performance & health data", coach: "Coach", coachSub: "Athletes, programs, sessions & analytics", toAthlete: "Switching to Athlete…", toCoach: "Switching to Coach…", error: "Could not switch experience. Try again." },
  es: { label: "EXPERIENCIA ACTUAL", aria: "Experiencia actual", note: "La misma cuenta y la misma sesión: solo cambia el contexto.", athlete: "Atleta", athleteSub: "Entreno, recuperación, rendimiento y datos de salud", coach: "Coach", coachSub: "Atletas, programas, sesiones y análisis", toAthlete: "Cambiando a Atleta…", toCoach: "Cambiando a Coach…", error: "No se pudo cambiar de experiencia. Inténtalo de nuevo." },
} as const;
import { trackEvent } from "@/lib/observability/posthog";
import { cn } from "@/lib/utils";

type Mode = "athlete" | "coach";

function asMode(role: UserRole | null | undefined): Mode {
  return role === "coach" ? "coach" : "athlete";
}

/**
 * Profile CURRENT EXPERIENCE switcher — not a second login and never a role choice.
 * Athlete is always present. The Coach option appears only when the SERVER says the coach
 * entitlement is live (GET /api/v1/identity/me → capabilities / coach.entitled); otherwise the
 * athlete sees "Become a Coach". Mirrors Android ActiveExperienceSwitcher.
 */
export function ActiveExperienceSwitcher() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  const t = useT();
  const { lang } = useLanguage();
  const sw = SW[lang === "en" || lang === "es" ? lang : "pt"];
  const [capabilities, setCapabilities] = useState<Set<Mode>>(new Set(["athlete"]));
  const [activeMode, setActiveMode] = useState<Mode>(asMode(user?.role));
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchIdentityMe().then((me) => {
      if (cancelled) return;
      // Backend truth wins. Without an answer the account is an athlete — never a guessed coach.
      const next = new Set<Mode>(["athlete"]);
      if (me && (me.coach?.entitled ?? me.capabilities.includes("coach"))) next.add("coach");
      setCapabilities(next);
      setActiveMode(next.has("coach") ? asMode(me?.activeMode ?? user?.role) : "athlete");
    });

    return () => {
      cancelled = true;
    };
  }, [user?.role]);

  const hasAthlete = capabilities.has("athlete");
  const hasCoach = capabilities.has("coach");
  if (!user) return null;

  async function selectMode(next: Mode) {
    if (next === activeMode || switching || !user) return;
    setError(null);
    setSwitching(true);
    const result = await persistActiveMode(next);
    if (!result) {
      setError(sw.error);
      setSwitching(false);
      return;
    }
    login({
      ...user,
      role: result.activeMode,
      athleteId: result.activeMode === "athlete" ? (user.athleteId ?? user.id) : user.athleteId,
      coachId: result.activeMode === "coach" ? (user.coachId ?? user.id) : user.coachId
    });
    setActiveMode(result.activeMode);
    setSwitching(false);
    router.push(dashboardPathForRole(result.activeMode));
  }

  return (
    <BentoCard
      elevation="2"
      data-testid="active_experience_switcher"
      label={sw.label}
    >
      <p className="mb-4 text-sm text-ink-300">{sw.note}</p>
      <div className="space-y-2" role="radiogroup" aria-label={sw.aria}>
        {hasAthlete ? (
          <ModeOption
            title={sw.athlete}
            subtitle={sw.athleteSub}
            selected={activeMode === "athlete"}
            enabled={!switching}
            testId="mode_option_athlete"
            onClick={() => void selectMode("athlete")}
          />
        ) : null}
        {hasCoach ? (
          <ModeOption
            title={sw.coach}
            subtitle={sw.coachSub}
            selected={activeMode === "coach"}
            enabled={!switching}
            testId="mode_option_coach"
            onClick={() => void selectMode("coach")}
          />
        ) : (
          <div className="space-y-3 rounded-2xl border border-white/10 p-4" data-testid="coach_not_active">
            <p className="font-semibold text-ink-50">{t("coachUpgrade", "coachNotActive")}</p>
            <p className="text-sm text-ink-400">{t("coachUpgrade", "coachPitch")}</p>
            <EliteButton asChild variant="secondary" size="sm">
              <Link
                href="/profile/coach"
                data-testid="unlock_coach_cta"
                onClick={() => trackEvent("coach_upgrade_started", { from: "profile_switcher" })}
              >
                {t("coachUpgrade", "becomeCoach")}
              </Link>
            </EliteButton>
          </div>
        )}
      </div>
      {switching ? (
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-eos-voltline" data-testid="mode_switching_label">
          {activeMode === "coach" ? sw.toAthlete : sw.toCoach}
        </p>
      ) : null}
      {error ? (
        <p className="mt-3 text-sm text-eos-alert" role="alert">
          {error}
        </p>
      ) : null}
    </BentoCard>
  );
}

function ModeOption({
  title,
  subtitle,
  selected,
  enabled,
  testId,
  onClick
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  enabled: boolean;
  testId: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={!enabled || selected}
      data-testid={testId}
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition",
        selected
          ? "border-eos-voltline/70 bg-eos-voltline/10"
          : "border-white/10 hover:border-white/20",
        (!enabled || selected) && "cursor-default"
      )}
    >
      <span
        className={cn(
          "mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
          selected ? "border-eos-voltline" : "border-ink-500"
        )}
        aria-hidden
      >
        {selected ? <span className="h-2 w-2 rounded-full bg-eos-voltline" /> : null}
      </span>
      <span>
        <span className="block font-semibold text-ink-50">{title}</span>
        <span className="mt-0.5 block text-sm text-ink-400">{subtitle}</span>
      </span>
    </button>
  );
}
