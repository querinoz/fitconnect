"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { AuthGate } from "@/components/auth-gate";
import { EliteAppPage } from "@/components/shell/elite";

type NotificationRow = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

function NotificationsBody() {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [rows, setRows] = useState<NotificationRow[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/v1/notifications")
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as { notifications?: NotificationRow[] };
      })
      .then((data) => {
        if (cancelled) return;
        setRows(Array.isArray(data.notifications) ? data.notifications : []);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <EliteAppPage
      eyebrow="Inbox"
      title="Notifications"
      subtitle="Only messages stored for this account. Nothing is invented when the list is empty."
    >
      {status === "loading" ? (
        <p className="text-sm text-eos-on-surface-muted">Loading notifications…</p>
      ) : null}
      {status === "error" ? (
        <p className="text-sm text-eos-on-surface-muted">Notifications are unavailable right now.</p>
      ) : null}
      {status === "ready" && rows.length === 0 ? (
        <p className="text-sm text-eos-on-surface-muted">No notifications yet.</p>
      ) : null}
      {status === "ready" && rows.length > 0 ? (
        <ul className="space-y-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="rounded-[var(--eos-radius-control)] border border-eos-outline px-4 py-3"
            >
              <p className="text-sm font-semibold text-eos-on-surface">{row.title}</p>
              <p className="mt-1 text-sm text-eos-on-surface-muted">{row.body}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </EliteAppPage>
  );
}

export default function NotificationsPage() {
  return (
    <AuthGate roles={["athlete", "coach", "admin"]}>
      <NotificationsBody />
    </AuthGate>
  );
}
