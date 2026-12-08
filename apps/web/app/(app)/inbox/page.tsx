"use client";

export const dynamic = "force-dynamic";

import { AuthGate } from "@/components/auth-gate";
import { InboxTabPanel } from "@/components/mobile/athlete-tab-panels";
import { useAthleteMessages } from "@/lib/api/hooks/use-athlete-messages";
import { useAuthStore } from "@/lib/auth-store";
import { resolveDashboardAthleteId } from "@/lib/dashboard/resolve-scope";

export default function AthleteInboxPage() {
  const user = useAuthStore((s) => s.user);
  const athleteId = resolveDashboardAthleteId(user);
  const { messages, loading } = useAthleteMessages(athleteId);

  return (
    <AuthGate roles={["athlete", "admin"]}>
      <div className="mx-auto w-full max-w-2xl px-4 pb-28 pt-3 lg:max-w-3xl lg:pb-10" data-testid="athlete-inbox">
        <InboxTabPanel messages={messages} loading={loading} />
      </div>
    </AuthGate>
  );
}
