"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { ZenithProfileBody, useZenithProfileCopy } from "@/components/profile/zenith-profile-body";
import type { ReactNode } from "react";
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
      <div className="mx-auto w-full max-w-2xl px-4 pb-28 pt-3 lg:max-w-6xl lg:pb-10" data-zenith-screen="profile">
      <AthleteZenithProfile
        name={user?.name ?? athlete?.name ?? copy.fallbackName}
        detail={sports.length ? sports.join(" · ") : null}
        extra={
          <>
            <ActiveExperienceSwitcher />
            <SportsIdentityForm userId={athleteId} />
            {stitchMobile ? undefined : <AthleteProfileForm />}
          </>
        }
      />
      </div>
    </AuthGate>
  );
}

function AthleteZenithProfile({ name, detail, extra }: { name: string; detail: string | null; extra: ReactNode }) {
  const c = useZenithProfileCopy();
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-50">{c.title}</h1>
        <FullMenuButton compact />
      </div>
      <ZenithProfileBody
        name={name}
        detail={detail}
        rows={[
          { href: "/settings/wearables", label: c.connections, testId: "profile-row-connections" },
          { href: "/ascend", label: c.goals, testId: "profile-row-goals" },
          { href: "/settings/appearance", label: c.settings, testId: "profile-row-settings" },
          { href: "/settings/privacy", label: c.privacy, testId: "profile-row-privacy" },
        ]}
      >
        {extra}
      </ZenithProfileBody>
    </>
  );
}
