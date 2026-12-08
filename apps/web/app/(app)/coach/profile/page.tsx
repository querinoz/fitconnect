"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { ZenithProfileBody, useZenithProfileCopy } from "@/components/profile/zenith-profile-body";
import type { ReactNode } from "react";
import { ProfileSettingsPanel } from "@/components/mobile/profile-settings-panel";
import { ActiveExperienceSwitcher } from "@/components/identity/active-experience-switcher";
import { BentoCard } from "@/components/elite-os";
import { useAuthStore } from "@/lib/auth-store";
import { useStitchMobile } from "@/lib/hooks/use-media-query";
import { useTheme } from "@/lib/theme/use-theme";
import { FullMenuButton } from "@/components/shell/elite/full-menu-button";

export default function CoachProfilePlaceholderPage() {
  const { matchCoach, setMatchCoach, coachTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const stitchMobile = useStitchMobile();

  const themeExtra = (
    <BentoCard elevation="1" className="flex flex-wrap items-center gap-3">
      <div className="min-w-[12rem] flex-1">
        <p className="font-semibold text-ink-50">Match my coach theme for athletes</p>
        <p className="text-sm text-ink-300">
          When on, connected athletes can follow your accent palette.
        </p>
      </div>
      <label className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          checked={matchCoach}
          onChange={(e) => setMatchCoach(e.target.checked)}
          className="peer sr-only"
          disabled={coachTheme === null}
        />
        <span className="h-6 w-11 rounded-full bg-eos-carbon transition-colors peer-checked:bg-eos-voltline" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-ink-100 transition-transform peer-checked:translate-x-5" />
      </label>
    </BentoCard>
  );

  return (
    <AuthGate roles={["coach", "admin"]}>
      <div className="mx-auto w-full max-w-2xl px-4 pb-28 pt-3 lg:max-w-6xl lg:pb-10" data-zenith-screen="profile">
        <CoachZenithProfile name={user?.name ?? "Coach"}>
          <ActiveExperienceSwitcher />
          {stitchMobile ? null : <ProfileSettingsPanel />}
          {themeExtra}
        </CoachZenithProfile>
      </div>
    </AuthGate>
  );
}

function CoachZenithProfile({ name, children }: { name: string; children: ReactNode }) {
  const c = useZenithProfileCopy();
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink-50">{c.title}</h1>
        <FullMenuButton compact />
      </div>
      <ZenithProfileBody
        name={name}
        isCoach
        showDevices={false}
        sectionTitle={c.workspace}
        rows={[
          { href: "/coach/athletes", label: c.athletes, testId: "coach-profile-row-athletes" },
          { href: "/coach/sessions", label: c.sessions, testId: "coach-profile-row-sessions" },
          { href: "/coach/earnings", label: c.earnings, testId: "coach-profile-row-earnings" },
          { href: "/coach/inbox", label: c.inbox, testId: "coach-profile-row-inbox" },
          { href: "/notifications", label: c.notifications, testId: "coach-profile-row-notifications" },
          { href: "/settings/appearance", label: c.settings, testId: "coach-profile-row-settings" },
        ]}
      >
        {children}
      </ZenithProfileBody>
    </>
  );
}
