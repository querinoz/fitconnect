"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowRight,
  Lock,
  LogOut,
  Mail,
  Sparkles,
  User
} from "lucide-react";
import {
  createDemoUserFromSignup,
  dashboardPathForRole,
  onboardingPathForRole,
  safeInternalNextPath,
  validateCredentials
} from "@/lib/auth";
import {
  continueSignedInSession,
  resumeFirebaseServerSession,
  signedInRedirectTarget
} from "@/lib/auth/continue-signed-in";
import {
  navigateAfterLogin,
  persistClientAuthSession
} from "@/lib/auth/complete-login";
import {
  authBackend,
  signInWithMagicLink,
  signInWithPassword,
  signUpWithPassword
} from "@/lib/auth/supabase-browser-auth";
import { applyIdentityToAuthUser, bootstrapProfile, persistOnboarding } from "@/lib/identity/client";
import { logoutAuthSession } from "@/lib/auth/use-supabase-auth-sync";
import { useAuthStore } from "@/lib/auth-store";
import { useAuthHydrated } from "@/lib/use-auth-hydrated";
import { useOnboardingStore } from "@/lib/onboarding/store";
import { formatMsg, useLanguage, useLocale, useT } from "@/lib/i18n-provider";
import { authErrorText } from "@/lib/auth/auth-error-copy";
import { OAuthRow } from "./oauth-row";
import {
  EliteAuthAlert,
  EliteAuthField,
  EliteAuthPanel
} from "@/components/auth/elite";
import { EliteButton } from "@/components/elite-os/elite-button";
import { EliteChip } from "@/components/elite-os/elite-chip";
import { BodyText, Headline } from "@/components/elite-os/typography";
import { useEliteMotion } from "@/lib/motion/use-elite-motion";
import { isDemoModeEnv } from "@/lib/auth/middleware-auth";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  mode: "signin" | "signup";
  heading: string;
  subtitle: string;
  submitLabel: string;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  redirectOverride?: string;
  coachDemoShortcut?: boolean;
  /** Compact single-column layout for route modals */
  embedded?: boolean;
}

export function AuthShell({
  mode,
  heading,
  subtitle,
  submitLabel,
  switchPrompt,
  switchLabel,
  switchHref,
  redirectOverride,
  coachDemoShortcut = false,
  embedded = false
}: AuthShellProps) {
  const t = useT();
  const { lang } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = useAuthStore((s) => s.registered);
  const registerDemo = useAuthStore((s) => s.registerDemo);
  const user = useAuthStore((s) => s.user);
  const setOnboardingRole = useOnboardingStore((s) => s.setRole);
  const hydrated = useAuthHydrated();
  const locale = useLocale();
  const { fadeUp, fadeIn, reduced, uiTransition } = useEliteMotion();
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Athlete-first identity: every new account is an Athlete. No role choice at sign-up or login;
  // Coach is a paid capability added later from Profile → Become a Coach.
  const signupRole = "athlete" as const;
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [magicLink, setMagicLink] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [magicSent, setMagicSent] = useState(false);

  const nextFromQuery = useMemo(
    () => safeInternalNextPath(searchParams.get("next")),
    [searchParams]
  );

  const authErrorParam = searchParams.get("error");
  const isDemoMode = isDemoModeEnv(process.env.NEXT_PUBLIC_DEMO_MODE);
  const bullets = isDemoMode ? locale.auth.demoBullets : locale.auth.bullets;

  function resolveRedirect(role: import("@/lib/auth").UserRole) {
    return redirectOverride ?? nextFromQuery ?? dashboardPathForRole(role);
  }

  async function completeLogin(
    authUser: import("@/lib/auth").AuthUser,
    options?: { persistDemoCookie?: boolean }
  ) {
    persistClientAuthSession(authUser, options);
    setSubmitted(false);
    const target = resolveRedirect(authUser.role);
    navigateAfterLogin(target);
  }

  useEffect(() => {
    if (mode !== "signin" || !coachDemoShortcut || !isDemoMode) return;
    setIdentifier("tomas@fitconnect.local");
    setPassword("Coach");
  }, [coachDemoShortcut, mode, isDemoMode]);

  useEffect(() => {
    if (mode !== "signin") return;
    let cancelled = false;
    void (async () => {
      if (sessionStorage.getItem("fc-signin-session-refresh") === "1") return;
      const ok = await resumeFirebaseServerSession();
      if (!ok || cancelled) return;
      sessionStorage.setItem("fc-signin-session-refresh", "1");
      const role = useAuthStore.getState().user?.role ?? "athlete";
      window.location.assign(
        signedInRedirectTarget({
          role,
          redirectOverride,
          nextPath: nextFromQuery
        })
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [mode, nextFromQuery, redirectOverride]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitted(true);
    setMagicSent(false);

    if (mode === "signin") {
      if (magicLink) {
        const result = await signInWithMagicLink(identifier.includes("@") ? identifier : email);
        setSubmitted(false);
        if (!result.ok) {
          setError(authErrorText(lang, result.code));
          return;
        }
        setMagicSent(true);
        return;
      }

      if (authBackend() === "demo") {
        const demoUser = validateCredentials(identifier, password, registered);
        if (demoUser) {
          await completeLogin(demoUser);
          return;
        }
        setError(t("auth", "invalidCredentials"));
        setSubmitted(false);
        return;
      }

      if (authBackend() === "firebase" && identifier.includes("@")) {
        const result = await signInWithPassword(identifier, password);
        if (!result.ok || !result.user) {
          setError(result.ok ? t("auth", "invalidCredentials") : authErrorText(lang, result.code));
          setSubmitted(false);
          return;
        }
        const profile = await bootstrapProfile({
          email: result.user.email,
          displayName: result.user.name
        });
        await completeLogin(applyIdentityToAuthUser(result.user, profile), {
          persistDemoCookie: false
        });
        return;
      }

      setError(t("auth", "invalidCredentials"));
      setSubmitted(false);
      return;
    }

    if (!termsAccepted) {
      setError(authErrorText(lang, "terms"));
      setSubmitted(false);
      return;
    }

    if (authBackend() === "firebase") {
      const result = await signUpWithPassword({
        email,
        password,
        name,
        role: signupRole
      });
      setSubmitted(false);
      if (!result.ok || !result.user) {
        setError(result.ok ? t("auth", "invalidCredentials") : authErrorText(lang, result.code));
        return;
      }
      // Bootstrap resolves the account to ATHLETE server-side.
      await bootstrapProfile({ email, displayName: name });
      await persistOnboarding({ role: signupRole, step: 0, completed: false });
      setOnboardingRole(signupRole);
      persistClientAuthSession(result.user, { persistDemoCookie: false });
      router.push(onboardingPathForRole(signupRole));
      return;
    }

    if (authBackend() !== "demo") {
      setError(authErrorText(lang, "configuration"));
      setSubmitted(false);
      return;
    }

    const cred = createDemoUserFromSignup({
      name,
      email,
      password,
      role: signupRole
    });
    registerDemo(cred);
    sessionStorage.setItem(
      "fitconnect-pending-signup",
      JSON.stringify({ name, email, password })
    );
    setOnboardingRole(signupRole);
    setSubmitted(false);
    router.push(onboardingPathForRole(signupRole));
  }

  function handleDemoOAuth() {
    if (mode === "signup") {
      setOnboardingRole(signupRole);
      sessionStorage.setItem(
        "fitconnect-pending-signup",
        JSON.stringify({
          name: "OAuth Athlete",
          email: "oauth-athlete@fitconnect.local",
          password: "oauth-demo"
        })
      );
      router.push(onboardingPathForRole(signupRole));
      return;
    }
    const demoUser = validateCredentials("Athlete", "Athlete");
    if (demoUser) {
      void completeLogin(demoUser);
    }
  }

  return (
    <div
      className={cn(
        embedded
          ? "relative w-full"
          : // Clear the fixed pill nav on every viewport, same offset as fc-marketing-hero.
          "relative flex min-h-[80dvh] flex-1 items-center overflow-hidden pb-16 pt-[calc(var(--fc-marketing-nav-offset)+1.5rem)] eos-floor"
      )}
    >
      {!embedded ? (
        <>
          <div
            aria-hidden
            className="pointer-events-none absolute -left-[10%] -top-[20%] hidden h-[70vw] lg:block w-[70vw] rounded-full bg-eos-voltline/20 blur-[120px]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-[20%] top-[40%] hidden h-[60vw] lg:block w-[60vw] rounded-full bg-eos-telemetry/30 blur-[120px]"
          />
        </>
      ) : null}
      <div
        className={cn(
          "relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 px-4",
          embedded ? "max-w-lg" : "fc-marketing-container lg:grid-cols-2"
        )}
      >
        <motion.aside
          initial={fadeUp.initial}
          animate={fadeUp.animate}
          transition={uiTransition}
          className={cn(embedded ? "hidden" : "hidden lg:block")}
        >
          <EliteChip tone="iris" as="span" className="gap-1.5">
            <Sparkles className="h-3 w-3" />
            {mode === "signin" ? t("nav", "signIn") : t("auth", "submitSignUp")}
          </EliteChip>
          <Headline className="mt-5 text-4xl xl:text-5xl">
            {heading.split(" ").slice(0, -2).join(" ")}{" "}
            <span className="bg-gradient-to-r from-eos-voltline to-eos-telemetry bg-clip-text text-transparent">
              {heading.split(" ").slice(-2).join(" ")}
            </span>
          </Headline>
          <BodyText className="mt-4 max-w-md text-lg">{subtitle}</BodyText>

          <ul className="mt-8 space-y-3">
            {bullets.map((line, i) => (
              <motion.li
                key={i}
                initial={fadeIn.initial}
                animate={fadeIn.animate}
                transition={{ ...uiTransition, delay: reduced ? 0 : 0.1 + i * 0.06 }}
                className="flex items-start gap-3 text-sm text-eos-on-surface-muted"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[var(--eos-radius-nested)] bg-eos-iris-glow/20 text-eos-iris ring-1 ring-eos-iris/30">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span>{line}</span>
              </motion.li>
            ))}
          </ul>
        </motion.aside>

        <motion.section
          initial={fadeUp.initial}
          animate={fadeUp.animate}
          transition={uiTransition}
        >
          <EliteAuthPanel
            badge={isDemoMode ? "LOCAL_DEMO" : "ONE LOGIN"}
            title={embedded ? heading : mode === "signin" ? t("auth", "submitSignIn") : t("auth", "submitSignUp")}
            subtitle={embedded ? subtitle : undefined}
          >
            {!embedded && (
              <div className="mb-5 lg:hidden">
                <BodyText className="text-sm">{subtitle}</BodyText>
              </div>
            )}

            <OAuthRow
              mode={mode}
              signupRole={signupRole}
              onDemoComplete={handleDemoOAuth}
            />

            {authErrorParam === "auth-unconfigured" ? (
              <EliteAuthAlert tone="error" className="mb-4">
                {authErrorText(lang, "configuration_env")}
              </EliteAuthAlert>
            ) : null}

            {mode === "signin" && hydrated && user && (
              <motion.div
                initial={fadeIn.initial}
                animate={fadeIn.animate}
                transition={uiTransition}
                className="mt-5"
              >
                <EliteAuthAlert tone="info">
                  <span className="block font-medium">{t("auth", "alreadySignedIn")}</span>
                  <span className="mt-1 block text-xs opacity-90">
                    {formatMsg(t("auth", "signedInAs"), { name: user.name })}
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <EliteButton
                      type="button"
                      size="sm"
                      onClick={() => {
                        void continueSignedInSession(user.id, resolveRedirect(user.role));
                      }}
                    >
                      {t("auth", "continueToDashboard")}
                    </EliteButton>
                    <EliteButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => void logoutAuthSession()}
                    >
                      <LogOut className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      {t("auth", "signOut")}
                    </EliteButton>
                  </div>
                </EliteAuthAlert>
              </motion.div>
            )}

            {magicSent ? (
              <EliteAuthAlert tone="success" className="mt-4">
                Magic link sent — check your inbox.
              </EliteAuthAlert>
            ) : null}

            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              {error ? <EliteAuthAlert tone="error">{error}</EliteAuthAlert> : null}

              {mode === "signup" && (
                <>
                  <EliteAuthField
                    id="name"
                    label={t("auth", "fullNameLabel")}
                    icon={User}
                    type="text"
                    required
                    value={name}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                    placeholder="Inês M."
                  />
                  <p className="text-xs text-eos-on-surface-muted" data-testid="signup-athlete-default">
                    You start as an Athlete. Want to coach others? Become a Coach later from your profile.
                  </p>
                </>
              )}

              {mode === "signin" ? (
                <div>
                  <EliteAuthField
                    id="identifier"
                    label={magicLink ? t("auth", "emailLabel") : t("auth", "usernameLabel")}
                    icon={magicLink ? Mail : User}
                    type={magicLink ? "email" : "text"}
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setIdentifier(e.target.value)}
                    placeholder={
                      magicLink ? t("auth", "emailPlaceholder") : t("auth", "usernamePlaceholder")
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setMagicLink((v) => !v)}
                    className="mt-2 text-xs text-eos-iris-soft hover:text-eos-iris"
                  >
                    {magicLink ? t("auth", "passwordSwitch") : t("auth", "magicLinkSwitch")}
                  </button>
                </div>
              ) : (
                <EliteAuthField
                  id="email"
                  label={t("auth", "emailLabel")}
                  icon={Mail}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder={t("auth", "emailPlaceholder")}
                />
              )}

              {!magicLink && (
                <EliteAuthField
                  id="password"
                  label={t("auth", "passwordLabel")}
                  icon={Lock}
                  type="password"
                  required
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  minLength={mode === "signup" ? 8 : undefined}
                  value={password}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  placeholder={
                    mode === "signin"
                      ? t("auth", "signInPasswordPlaceholder")
                      : t("auth", "passwordPlaceholder")
                  }
                />
              )}

              {mode === "signup" && (
                <label className="flex cursor-pointer items-start gap-2 text-xs text-eos-on-surface-muted">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 rounded border-eos-outline accent-eos-voltline"
                  />
                  <span>{t("auth", "termsAgreement")}</span>
                </label>
              )}

              <EliteButton type="submit" className="w-full min-h-[48px]" disabled={submitted}>
                {submitted ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-eos-floor/40 border-t-eos-floor" />
                    {magicLink && mode === "signin" ? t("auth", "magicLinkSending") : submitLabel}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    {magicLink && mode === "signin" ? t("auth", "magicLinkSend") : submitLabel}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </EliteButton>
            </form>

            <BodyText className="mt-5 text-[11px] leading-relaxed">{t("auth", "legalNote")}</BodyText>

            <div className="mt-5 border-t border-eos-outline pt-5 text-center text-sm text-eos-on-surface-muted">
              {switchPrompt}{" "}
              <Link
                href={switchHref}
                className="font-semibold text-eos-voltline hover:text-eos-voltline/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eos-iris/50 rounded-md"
              >
                {switchLabel}
              </Link>
            </div>
          </EliteAuthPanel>
        </motion.section>
      </div>
    </div>
  );
}
