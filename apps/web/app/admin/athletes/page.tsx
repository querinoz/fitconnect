import { BentoCard, EliteChip } from "@/components/elite-os";
import { loadAdminAthletes } from "@/lib/admin/kpis";
import { EliteAppPage } from "@/components/shell/elite";
import { ADMIN_COPY, adminStatus } from "@/lib/i18n/admin-copy";
import { getServerLang } from "@/lib/i18n/server";

/** Privileged Postgres. Never SSG against CI/Vercel env (including docker host `base`). */
export const dynamic = "force-dynamic";

export default async function AdminAthletesPage() {
  const athletes = await loadAdminAthletes();
  const c = ADMIN_COPY[await getServerLang()];

  return (
    <EliteAppPage
      eyebrow={c.eyebrow}
      title={c.athletesTitle}
      subtitle={c.athletesSubtitle}
    >
      <BentoCard elevation="1" padding="none" className="overflow-hidden">
        {athletes.length === 0 ? (
          <p className="px-4 py-8 text-sm text-eos-on-surface-muted">{c.athletesEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-eos-surface-container text-left text-eos-on-surface-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">{c.colUser}</th>
                  <th className="px-4 py-3 font-medium">{c.colPlan}</th>
                  <th className="px-4 py-3 font-medium">{c.colStatus}</th>
                </tr>
              </thead>
              <tbody>
                {athletes.map((row) => (
                  <tr key={row.id} className="border-t border-eos-outline">
                    <td className="px-4 py-3 font-medium text-ink-100">{row.id}</td>
                    <td className="px-4 py-3 capitalize">{row.plan}</td>
                    <td className="px-4 py-3">
                      <EliteChip as="span" tone="performance">
                        {adminStatus(c, row.status)}
                      </EliteChip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </BentoCard>
    </EliteAppPage>
  );
}
