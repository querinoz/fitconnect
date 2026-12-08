"use client";

import { useState } from "react";
import { AuthGate } from "@/components/auth-gate";
import { EliteAppPage } from "@/components/shell/elite";
import { BentoCard, EliteButton } from "@/components/elite-os";

export default function PrivacySettingsPage() {
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function requestDeletion() {
    setPending(true);
    setMessage(null);
    const response = await fetch("/api/v1/account/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm })
    });
    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
      firebaseAuth?: string;
    };
    setPending(false);
    if (!response.ok) {
      setMessage(body.error ?? "deletion_failed");
      return;
    }
    setMessage(`deleted · Firebase Auth ${body.firebaseAuth ?? "PENDING_HUMAN"}`);
  }

  return (
    <AuthGate roles={["athlete", "coach", "admin"]}>
      <EliteAppPage
        eyebrow="Privacidade"
        title="Conta e dados"
        subtitle="Pede a eliminação dos teus dados da app FitConnect."
      >
        <div className="grid items-start gap-4 lg:grid-cols-12" data-testid="privacy-desktop">
        <BentoCard elevation="1" className="space-y-3 lg:col-span-7">
          <p className="text-sm text-ink-300">
            Type DELETE to confirm. This cannot be undone from the app. Demo mode refuses deletion.
          </p>
          <input
            className="w-full rounded-md border border-[var(--border-xs)] bg-ink-950 px-3 py-2 text-sm"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            aria-label="Deletion confirmation"
          />
          <EliteButton
            type="button"
            variant="danger"
            disabled={pending || confirm !== "DELETE"}
            onClick={() => void requestDeletion()}
          >
            Request account deletion
          </EliteButton>
          {message ? <p className="text-xs text-eos-recovery">{message}</p> : null}
        </BentoCard>
        <BentoCard elevation="1" className="space-y-2 lg:col-span-5">
          <p className="text-sm text-ink-300">
            Demo mode refuses deletion. The request goes to the account API and does not report a completed delete unless that API says so.
          </p>
        </BentoCard>
        </div>
      </EliteAppPage>
    </AuthGate>
  );
}
