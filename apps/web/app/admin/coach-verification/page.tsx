"use client";

import { BentoCard, EliteButton, EliteChip } from "@/components/elite-os";
import { useVerificationStore } from "@/lib/coach/verification-store";
import { EliteAppPage } from "@/components/shell/elite";
import { toastSuccess } from "@/lib/toast/store";
import { useLanguage } from "@/lib/i18n-provider";
import { ADMIN_COPY, adminStatus, fill } from "@/lib/i18n/admin-copy";

const DATE_LOCALE = { pt: "pt-PT", en: "en-GB", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT" } as const;

const statusTone = {
  approved: "performance",
  rejected: "alert",
  under_review: "iris",
  pending: "neutral"
} as const;

export default function CoachVerificationAdminPage() {
  const cases = useVerificationStore((s) => s.cases);
  const updateStatus = useVerificationStore((s) => s.updateStatus);
  const { lang } = useLanguage();
  const copy = ADMIN_COPY[lang];

  function approve(id: string, name: string) {
    updateStatus(id, "approved");
    toastSuccess(copy.approvedToastTitle, fill(copy.approvedToastBody, { name }));
  }

  return (
    <EliteAppPage
      eyebrow={copy.eyebrow}
      title={copy.verificationTitle}
      subtitle={copy.verificationSubtitle}
    >
      <div className="space-y-4">
        {cases.length === 0 && (
          <p className="text-sm text-eos-on-surface-muted">{copy.verificationEmpty}</p>
        )}
        {cases.map((c) => (
          <BentoCard key={c.id} elevation="1">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-ink-100">{c.coachName}</h2>
                <p className="text-sm text-eos-on-surface-muted">{c.email}</p>
                <p className="mt-1 text-xs text-eos-on-surface-muted">
                  {c.sports.join(", ")} · {fill(copy.submittedOn, { date: new Date(c.submittedAt).toLocaleDateString(DATE_LOCALE[lang]) })}
                </p>
              </div>
              <EliteChip as="span" tone={statusTone[c.status]}>
                {adminStatus(copy, c.status)}
              </EliteChip>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <EliteButton
                size="sm"
                onClick={() => approve(c.id, c.coachName)}
                disabled={c.status === "approved"}
              >
                {copy.approve}
              </EliteButton>
              <EliteButton
                size="sm"
                variant="secondary"
                onClick={() => updateStatus(c.id, "under_review")}
                disabled={c.status === "under_review"}
              >
                {copy.markReviewing}
              </EliteButton>
              <EliteButton
                size="sm"
                variant="ghost"
                onClick={() => updateStatus(c.id, "rejected")}
                disabled={c.status === "rejected"}
              >
                {copy.reject}
              </EliteButton>
            </div>
          </BentoCard>
        ))}
      </div>
    </EliteAppPage>
  );
}
