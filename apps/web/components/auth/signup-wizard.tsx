"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, Target, User } from "lucide-react";
import {
  createDemoUserFromSignup,
  onboardingPathForRole
} from "@/lib/auth";
import {
  authBackend,
  signUpWithPassword
} from "@/lib/auth/supabase-browser-auth";
import { useAuthStore } from "@/lib/auth-store";
import { useOnboardingStore } from "@/lib/onboarding/store";
import { useLanguage, useT } from "@/lib/i18n-provider";
import { OAuthRow } from "@/components/oauth-row";
import {
  EliteAuthAlert,
  EliteAuthField,
  EliteAuthPanel
} from "@/components/auth/elite";
import { EliteButton } from "@/components/elite-os/elite-button";
import { EliteChip } from "@/components/elite-os/elite-chip";
import { Headline, LabelCaps } from "@/components/elite-os/typography";
import { cn } from "@/lib/utils";
import { useEliteMotion } from "@/lib/motion/use-elite-motion";

const GOALS = [
  "Performance",
  "Strength",
  "Endurance",
  "Weight loss",
  "Recovery",
  "Competition prep"
] as const;

/**
 * Athlete-first: there is no role step. Every account starts as an Athlete;
 * Coach is a paid capability added later from Profile → Become a Coach.
 */
const STEPS = ["Goals", "Experience", "Account"] as const;

type L3 = "pt" | "en" | "es";
const GOAL_LABELS: Record<L3, Record<(typeof GOALS)[number], string>> = {
  pt: { Performance: "Performance", Strength: "Força", Endurance: "Resistência", "Weight loss": "Perda de peso", Recovery: "Recuperação", "Competition prep": "Preparar competição" },
  en: { Performance: "Performance", Strength: "Strength", Endurance: "Endurance", "Weight loss": "Weight loss", Recovery: "Recovery", "Competition prep": "Competition prep" },
  es: { Performance: "Rendimiento", Strength: "Fuerza", Endurance: "Resistencia", "Weight loss": "Pérdida de peso", Recovery: "Recuperación", "Competition prep": "Preparar competición" }
};
const COPY: Record<L3, Record<string, string>> = {
  pt: { badge: "Registo", goals: "Os teus objetivos", goalsBody: "Começas como Atleta. Escolhe até 3 objetivos.", level: "Nível de experiência", beginner: "Iniciante", intermediate: "Intermédio", advanced: "Avançado", create: "Cria a tua conta", createBody: "É rápido e fácil.", name: "Nome", creating: "A criar…", back: "Voltar", next: "Seguinte", terms: "Aceita os termos para criares conta.", unconfigured: "A autenticação não está configurada." },
  en: { badge: "Sign up", goals: "Your goals", goalsBody: "You start as an Athlete. Pick up to 3 goals.", level: "Experience level", beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced", create: "Create your account", createBody: "Quick and easy.", name: "Name", creating: "Creating…", back: "Back", next: "Next", terms: "Accept the terms to create an account.", unconfigured: "Authentication is not configured." },
  es: { badge: "Registro", goals: "Tus objetivos", goalsBody: "Empiezas como Atleta. Elige hasta 3 objetivos.", level: "Nivel de experiencia", beginner: "Principiante", intermediate: "Intermedio", advanced: "Avanzado", create: "Crea tu cuenta", createBody: "Rápido y fácil.", name: "Nombre", creating: "Creando…", back: "Atrás", next: "Siguiente", terms: "Acepta los términos para crear una cuenta.", unconfigured: "La autenticación no está configurada." }
};
const SIGNUP_ROLE = "athlete" as const;

type SignupWizardProps = {
  embedded?: boolean;
};

export function SignupWizard({ embedded = false }: SignupWizardProps) {
  const t = useT();
  const { lang } = useLanguage();
  const l3: L3 = lang === "en" || lang === "es" ? lang : "pt";
  const c = COPY[l3];
  const router = useRouter();
  const registerDemo = useAuthStore((s) => s.registerDemo);
  const setOnboardingRole = useOnboardingStore((s) => s.setRole);
  const { reduced, uiTransition } = useEliteMotion();

  const [step, setStep] = useState(0);
  const role = SIGNUP_ROLE;
  const [goals, setGoals] = useState<string[]>([]);
  const [experience, setExperience] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function toggleGoal(goal: string) {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal].slice(0, 3)
    );
  }

  function nextStep() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function prevStep() {
    setStep((s) => Math.max(s - 1, 0));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!termsAccepted) {
      setError(c.terms);
      return;
    }
    setError(null);
    setSubmitting(true);

    sessionStorage.setItem(
      "fitconnect-signup-intent",
      JSON.stringify({ role, goals, experience })
    );

    if (authBackend() === "firebase") {
      const result = await signUpWithPassword({ email, password, name, role });
      setSubmitting(false);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      const { bootstrapProfile, persistOnboarding } = await import("@/lib/identity/client");
      // Bootstrap resolves the account to ATHLETE server-side (no role choice).
      await bootstrapProfile({ email, displayName: name });
      await persistOnboarding({
        role,
        step: 0,
        completed: false,
        payload: { goals, experience }
      });
      setOnboardingRole(role);
      router.push(onboardingPathForRole(role));
      return;
    }

    if (authBackend() !== "demo") {
      setSubmitting(false);
      setError(c.unconfigured);
      return;
    }

    const cred = createDemoUserFromSignup({ name, email, password, role });
    registerDemo(cred);
    sessionStorage.setItem(
      "fitconnect-pending-signup",
      JSON.stringify({ name, email, password })
    );
    setOnboardingRole(role);
    setSubmitting(false);
    router.push(onboardingPathForRole(role));
  }

  function handleDemoOAuth() {
    setOnboardingRole(SIGNUP_ROLE);
    sessionStorage.setItem(
      "fitconnect-pending-signup",
      JSON.stringify({
        name: "OAuth Athlete",
        email: "oauth-athlete@fitconnect.local",
        password: "oauth-demo"
      })
    );
    router.push(onboardingPathForRole(SIGNUP_ROLE));
  }

  const canContinue =
    (step === 0 && goals.length > 0) ||
    step === 1 ||
    step === 2;

  return (
    <div className={cn("w-full", !embedded && "eos-floor fc-marketing-hero fc-marketing-container pb-16")}>
      <EliteAuthPanel
        badge={c.badge}
        headerAction={
          <LabelCaps className="text-eos-on-surface-subtle">
            {step + 1} / {STEPS.length}
          </LabelCaps>
        }
        className="mx-auto max-w-lg"
      >
        <div className="mb-6 flex gap-1">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                i <= step ? "bg-eos-voltline" : "bg-eos-outline"
              )}
              aria-hidden
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: reduced ? 0 : 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduced ? 0 : -12 }}
            transition={uiTransition}
          >
            {step === 0 && (
              <div className="space-y-4" data-testid="signup-step-goals">
                <Headline className="flex items-center gap-2">
                  <Target className="h-6 w-6 text-eos-voltline" /> {c.goals}
                </Headline>
                <p className="text-sm text-eos-on-surface-muted">
                  {c.goalsBody}
                </p>
                <div className="flex flex-wrap gap-2">
                  {GOALS.map((g) => (
                    <EliteChip
                      key={g}
                      tone={goals.includes(g) ? "volt" : "neutral"}
                      as="button"
                      type="button"
                      onClick={() => toggleGoal(g)}
                    >
                      {GOAL_LABELS[l3][g]}
                    </EliteChip>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4" data-testid="signup-step-level">
                <Headline>{c.level}</Headline>
                <div className="grid gap-2">
                  {(["beginner", "intermediate", "advanced"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperience(lvl)}
                      className={cn(
                        "rounded-[var(--eos-radius-control)] border px-4 py-3 text-left text-sm font-semibold capitalize transition",
                        experience === lvl
                          ? "border-eos-voltline/40 bg-eos-voltline-dim text-eos-voltline"
                          : "border-eos-outline text-eos-on-surface-muted hover:border-eos-outline-strong"
                      )}
                    >
                      {c[lvl]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <form onSubmit={onSubmit} className="space-y-4">
                <Headline>{c.create}</Headline>
                <p className="text-sm text-eos-on-surface-muted">{c.createBody}</p>
                <OAuthRow mode="signup" signupRole={SIGNUP_ROLE} onDemoComplete={handleDemoOAuth} />
                <EliteAuthField
                  id="name"
                  label={c.name}
                  icon={User}
                  required
                  value={name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  placeholder={c.name}
                />
                <EliteAuthField
                  id="email"
                  label={t("auth", "emailLabel")}
                  type="email"
                  required
                  value={email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder={t("auth", "emailPlaceholder")}
                />
                <EliteAuthField
                  id="password"
                  label={t("auth", "passwordLabel")}
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  placeholder={t("auth", "passwordPlaceholder")}
                />
                <label className="flex items-start gap-2 text-xs text-eos-on-surface-muted">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 accent-eos-voltline"
                  />
                  {t("auth", "legalNote")}
                </label>
                {error ? <EliteAuthAlert tone="error">{error}</EliteAuthAlert> : null}
                <EliteButton type="submit" disabled={submitting} className="w-full">
                  {submitting ? c.creating : t("auth", "submitSignUp")}
                </EliteButton>
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-eos-outline pt-5">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 0}
            className="inline-flex items-center gap-1 text-sm text-eos-on-surface-muted disabled:opacity-40 hover:text-eos-on-surface"
          >
            <ArrowLeft className="h-4 w-4" /> {c.back}
          </button>
          {step < STEPS.length - 1 ? (
            <EliteButton type="button" onClick={nextStep} disabled={!canContinue} size="sm" data-testid="signup-next">
              {c.next} <ArrowRight className="h-4 w-4" />
            </EliteButton>
          ) : null}
        </div>

        <p className="mt-5 text-center text-sm text-eos-on-surface-muted">
          {t("auth", "haveAccount")}{" "}
          <Link href="/signin" className="font-semibold text-eos-voltline hover:text-eos-voltline/80">
            {t("auth", "signInLink")}
          </Link>
        </p>
      </EliteAuthPanel>
    </div>
  );
}
