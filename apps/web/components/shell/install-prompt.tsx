"use client";

import { useInstallPrompt } from "@/lib/pwa/use-install-prompt";
import { VoltButton } from "@/components/ui-glass/volt-button";
import { GlassCard } from "@/components/ui-glass/glass-card";
import { useLocale } from "@/lib/i18n-provider";

export function InstallPrompt() {
  const { canInstall, prompt } = useInstallPrompt();
  const d = useLocale().downloadSection;
  if (!canInstall) return null;
  return (
    <GlassCard tone="active" className="flex items-center gap-3" data-testid="pwa-install-prompt">
      <div className="flex-1 min-w-0">
        <p className="font-semibold">{d.installApp}</p>
        <p className="text-sm text-ink-300">{d.subtitle}</p>
      </div>
      <VoltButton onClick={() => void prompt()}>{d.installApp}</VoltButton>
    </GlassCard>
  );
}
