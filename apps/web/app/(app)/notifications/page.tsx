"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { AuthGate } from "@/components/auth-gate";
import { useAuthStore } from "@/lib/auth-store";
import { resolveDashboardAthleteId } from "@/lib/dashboard/resolve-scope";
import { useT } from "@/lib/i18n-provider";
import type { ThreadMessage } from "@fitconnect/types";

type NotificationRow = {
  id: string;
  title: string;
  body: string;
  deepLink?: string | null;
  read: boolean;
  createdAt: string;
};

type Load<T> = { status: "loading" } | { status: "ready"; data: T } | { status: "error" };

/**
 * Android NotificationsScreen layout: activity header, alerts, then coach messages.
 * Lists only rows the APIs return. Empty and error stay explicit.
 */
function NotificationsBody() {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const athleteId = resolveDashboardAthleteId(user);
  const [alerts, setAlerts] = useState<Load<NotificationRow[]>>({ status: "loading" });
  const [messages, setMessages] = useState<Load<ThreadMessage[]>>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/v1/notifications", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as { notifications?: NotificationRow[] };
      })
      .then((data) => {
        if (!cancelled) setAlerts({ status: "ready", data: Array.isArray(data.notifications) ? data.notifications : [] });
      })
      .catch(() => {
        if (!cancelled) setAlerts({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!athleteId) {
      setMessages({ status: "ready", data: [] });
      return;
    }
    let cancelled = false;
    void fetch(`/api/v1/messages?athleteId=${encodeURIComponent(athleteId)}`, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as { messages?: ThreadMessage[] };
      })
      .then((data) => {
        if (!cancelled) setMessages({ status: "ready", data: Array.isArray(data.messages) ? data.messages : [] });
      })
      .catch(() => {
        if (!cancelled) setMessages({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [athleteId]);

  const rows = alerts.status === "ready" ? alerts.data : [];
  const inbox = messages.status === "ready" ? messages.data : [];
  const unread = inbox.filter((m) => m.unread).length;

  return (
    <div
      className="mx-auto grid w-full max-w-2xl gap-4 px-4 pb-28 pt-3 lg:max-w-6xl lg:grid-cols-12 lg:items-start lg:gap-6 lg:pb-10"
      data-testid="athlete_notifications"
    >
      <header className="eos-surface-plate space-y-2 p-4 lg:col-span-12" data-glass="1" data-testid="notifications-header">
        <p className="zenith-section-label">{t("zenith", "activityCenter")}</p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{t("zenith", "notifications")}</h1>
            <p className="mt-1 text-sm text-white/60">
              Só mensagens guardadas nesta conta. Nada é inventado quando a lista está vazia.
            </p>
          </div>
          {alerts.status === "ready" ? (
            <span className="rounded-full border border-eos-voltline/40 px-2 py-1 text-xs font-semibold tabular-nums text-eos-voltline">
              {String(rows.length).padStart(2, "0")}
            </span>
          ) : null}
        </div>
        <p className="text-xs text-white/55">
          {t("zenith", "coachMessages")}
          {messages.status === "ready" ? ` · ${unread}` : messages.status === "loading" ? " · …" : " · indisponível"}
        </p>
      </header>

      <section className="space-y-2 lg:col-span-7" data-testid="notification-alerts">
        <h2 className="zenith-section-label">{t("zenith", "alerts")}</h2>
        {alerts.status === "loading" ? <p className="eos-surface-plate p-4 text-sm text-white/55" data-glass="1">A carregar notificações…</p> : null}
        {alerts.status === "error" ? (
          <p className="eos-surface-plate p-4 text-sm text-white/70" data-glass="1">As notificações não estão disponíveis agora.</p>
        ) : null}
        {alerts.status === "ready" && rows.length === 0 ? (
          <p className="eos-surface-plate p-4 text-sm text-white/70" data-glass="1">Sem notificações por agora.</p>
        ) : null}
        {alerts.status === "ready" && rows.length > 0 ? (
          <ul className="space-y-2">
            {rows.map((row) => (
              <li key={row.id} className="eos-surface-plate space-y-1 p-4" data-glass="1">
                <p className="text-sm font-semibold text-white">{row.title}</p>
                <p className="text-sm text-white/75">{row.body}</p>
                {row.deepLink ? <p className="text-[11px] text-white/40">{row.deepLink}</p> : null}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section className="space-y-2 lg:col-span-5 lg:sticky lg:top-4" data-testid="notification-messages">
        <h2 className="zenith-section-label">{t("zenith", "coachMessages")}</h2>
        {messages.status === "loading" ? <p className="eos-surface-plate p-4 text-sm text-white/55" data-glass="1">…</p> : null}
        {messages.status === "error" ? <p className="eos-surface-plate p-4 text-sm text-white/70" data-glass="1">Indisponível</p> : null}
        {messages.status === "ready" && inbox.length === 0 ? (
          <p className="eos-surface-plate p-4 text-sm text-white/70" data-glass="1">{t("zenith", "noCoachMessages")}</p>
        ) : null}
        {messages.status === "ready" && inbox.length > 0 ? (
          <ul className="space-y-2">
            {inbox.map((m) => (
              <li key={m.id} className="eos-surface-plate space-y-1 p-4" data-glass="1">
                <p className="text-sm text-white/85">{m.preview}</p>
                <p className="text-[11px] text-white/40">{m.when}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <AuthGate roles={["athlete", "coach", "admin"]}>
      <NotificationsBody />
    </AuthGate>
  );
}
