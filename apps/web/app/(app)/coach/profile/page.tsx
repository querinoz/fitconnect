"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { ProfileTabPanel } from "@/components/mobile/athlete-tab-panels";
import { ProfileSettingsPanel } from "@/components/mobile/profile-settings-panel";
import { ActiveExperienceSwitcher } from "@/components/identity/active-experience-switcher";
import { EliteAppPage } from "@/components/shell/elite";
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
      {stitchMobile ? (
        <ProfileTabPanel
          isCoach
          name={user?.name ?? "Coach"}
          streakDays={0}
          readinessScore={null}
          extra={
            <>
              <ActiveExperienceSwitcher />
              {themeExtra}
            </>
          }
        />
      ) : (
        <EliteAppPage
          eyebrow="Coach"
          title="Profile"
          subtitle="Branding, availability and athlete-facing theme defaults."
        >
          <ActiveExperienceSwitcher />
          <ProfileSettingsPanel />
          {themeExtra}
        </EliteAppPage>
      )}
    <FullMenuButton />
    </AuthGate>
  );
}
