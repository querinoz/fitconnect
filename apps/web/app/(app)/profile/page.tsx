"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { ProfileTabPanel } from "@/components/mobile/athlete-tab-panels";
import { AthleteProfileForm } from "@/components/athlete/athlete-profile-form";
import { SportsIdentityForm } from "@/components/profile/sports-identity-form";
import { ActiveExperienceSwitcher } from "@/components/identity/active-experience-switcher";
import { useAuthStore } from "@/lib/auth-store";
import { resolveDashboardAthleteId } from "@/lib/dashboard/resolve-scope";
import { selectAthlete, useDashboardStore } from "@/lib/dashboard-store";
import { useStitchMobile } from "@/lib/hooks/use-media-query";
import { useLocale } from "@/lib/i18n-provider";
import { FullMenuButton } from "@/components/shell/elite/full-menu-button";

export default function AthleteProfilePage() {
  const user = useAuthStore((s) => s.user);
  const athleteId = resolveDashboardAthleteId(user);
  const athlete = useDashboardStore((s) => selectAthlete(s, athleteId));
  const stitchMobile = useStitchMobile();
  const copy = useLocale().mobileApp.profile;
  const sports = athlete?.sports?.filter(Boolean) ?? [];

  return (
    <AuthGate roles={["athlete", "admin"]}>
      <div className="mx-auto w-full max-w-2xl px-4 pb-8 pt-3">
      <ProfileTabPanel
        name={user?.name ?? athlete?.name ?? copy.fallbackName}
        identityLine={sports.length ? sports.join(" · ") : null}
        streakDays={(athlete?.streakWeeks ?? 0) * 7}
        readinessScore={athlete?.readiness ?? null}
        extra={
          <>
            <FullMenuButton />
            <ActiveExperienceSwitcher />
            <SportsIdentityForm userId={athleteId} />
            {stitchMobile ? undefined : <AthleteProfileForm />}
            <p className="mt-4 text-sm">
              <a className="text-eos-telemetry underline-offset-4 hover:underline" href="/nutrition">
                Nutrition — targets, food search, confirm log
              </a>
            </p>
            <p className="mt-2 text-sm">
              <a className="text-eos-telemetry underline-offset-4 hover:underline" href="/martial-arts">
                Martial Arts OS — discipline, rank, gym, competition
              </a>
            </p>
          </>
        }
      />
      </div>
    </AuthGate>
  );
}
