import {
  Activity,
  BadgeCheck,
  Calendar,
  CreditCard,
  Users
} from "lucide-react";
import { EliteStatTile } from "@/components/dashboard/elite";
import { BentoGrid, EliteChip } from "@/components/elite-os";
import { loadAdminKpis } from "@/lib/admin/kpis";
import { formatPrice } from "@/lib/utils";
import { EliteAppPage } from "@/components/shell/elite";
import { ADMIN_COPY } from "@/lib/i18n/admin-copy";
import { getServerLang } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const kpis = await loadAdminKpis();
  const c = ADMIN_COPY[await getServerLang()];

  return (
    <EliteAppPage
      eyebrow={c.eyebrow}
      title={c.overviewTitle}
      subtitle={
        kpis.source === "database"
          ? c.overviewLive
          : c.overviewUnavailable
      }
      action={
        <EliteChip as="span" tone="telemetry">
          {kpis.source === "database" ? c.sourceDatabase : c.sourceUnavailable}
        </EliteChip>
      }
    >
      <BentoGrid cols={3}>
        <EliteStatTile icon={Users} label={c.tilePaidAthletes} value={String(kpis.paidAthletes)} />
        <EliteStatTile
          icon={BadgeCheck}
          label={c.tileCoachCapabilities}
          value={String(kpis.verifiedCoaches)}
          tone="performance"
        />
        <EliteStatTile
          icon={CreditCard}
          label={c.tileSubscriptionVolume}
          value={formatPrice(kpis.mrrEur)}
          tone="volt"
        />
        <EliteStatTile
          icon={Calendar}
          label={c.tilePaidSessions}
          value={String(kpis.sessionsThisWeek)}
        />
        <EliteStatTile
          icon={Activity}
          label={c.tileGoalCompletion}
          value={`${Math.round(kpis.goalCompletionRate * 100)}%`}
          tone="telemetry"
        />
        <EliteStatTile
          icon={Users}
          label={c.tilePendingVerifications}
          value={String(kpis.pendingVerifications)}
          tone="iris"
        />
      </BentoGrid>
    </EliteAppPage>
  );
}
