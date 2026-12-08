"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { ProfileSettingsPanel } from "@/components/mobile/profile-settings-panel";
import { EliteAppPage } from "@/components/shell/elite";
import { BentoCard } from "@/components/elite-os";
import { useTheme } from "@/lib/theme/use-theme";

export default function AppearanceSettingsPage() {
  const { matchCoach, setMatchCoach, coachTheme } = useTheme();

  return (
    <AuthGate>
      <EliteAppPage
        eyebrow="Definições"
        title="Aparência"
        subtitle="Tema, preferências de movimento e paleta do treinador."
      >
        <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-6" data-testid="appearance-desktop">
        <div className="eos-surface-plate p-1 lg:col-span-7" data-glass="1" data-testid="appearance-primary">
        <ProfileSettingsPanel />
        </div>
        <BentoCard elevation="1" className="eos-surface-plate flex flex-wrap items-center gap-3 lg:col-span-5 lg:sticky lg:top-4" data-testid="appearance-aside">
          <div className="flex-1 min-w-[12rem]">
            <p className="font-semibold text-ink-50">Match my coach</p>
            <p className="text-sm text-ink-300">
              {coachTheme !== null
                ? "When on, your theme follows your coach's selected theme."
                : "Connect a coach to enable this."}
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
        </div>
      </EliteAppPage>
    </AuthGate>
  );
}
