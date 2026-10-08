import { BentoCard } from "@/components/elite-os";
import { loadAdminFunnel } from "@/lib/admin/kpis";
import { EliteAppPage } from "@/components/shell/elite";
import { ADMIN_COPY, fill, funnelLabel } from "@/lib/i18n/admin-copy";
import { getServerLang } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const funnel = await loadAdminFunnel();
  const hasEvents = funnel.some((step) => step.count > 0);
  const c = ADMIN_COPY[await getServerLang()];

  return (
    <EliteAppPage
      eyebrow={c.eyebrow}
      title={c.analyticsTitle}
      subtitle={
        hasEvents
          ? c.analyticsLive
          : c.analyticsEmpty
      }
    >
      <div className="space-y-4">
        {funnel.map((step) => (
          <BentoCard key={step.label} elevation="1">
            <div className="flex items-center justify-between gap-4">
              <p className="font-semibold text-ink-100">{funnelLabel(c, step.label)}</p>
              <p className="text-sm text-eos-on-surface-muted">{fill(c.events, { n: step.count })}</p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-eos-surface-container">
              <div
                className="h-full bg-gradient-to-r from-eos-iris to-eos-voltline"
                style={{ width: `${Math.round(step.rate * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-eos-on-surface-muted">
              {fill(c.ofSignup, { p: Math.round(step.rate * 100) })}
            </p>
          </BentoCard>
        ))}
      </div>
    </EliteAppPage>
  );
}
