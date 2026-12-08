"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useShellStore } from "@/lib/shell/shell-store";
import { useT } from "@/lib/i18n-provider";

type NotificationRow = {
  id: string;
  title: string;
  body: string;
};

type Load = { status: "idle" } | { status: "loading" } | { status: "ready"; rows: NotificationRow[] } | { status: "error" };

export function ZenithNotificationCenter() {
  const t = useT();
  const open = useShellStore((s) => s.notificationsOpen);
  const setOpen = useShellStore((s) => s.setNotificationsOpen);
  const [load, setLoad] = useState<Load>({ status: "idle" });

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoad({ status: "loading" });
    void fetch("/api/v1/notifications", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        return (await res.json()) as { notifications?: NotificationRow[] };
      })
      .then((data) => {
        if (!cancelled) {
          setLoad({ status: "ready", rows: Array.isArray(data.notifications) ? data.notifications : [] });
        }
      })
      .catch(() => {
        if (!cancelled) setLoad({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[180] bg-eos-floor/70 backdrop-blur-md" />
        <Dialog.Content
          className="fixed right-4 top-20 z-[181] w-[min(calc(100%-2rem),24rem)] rounded-[var(--eos-radius-modal)] border border-eos-outline bg-eos-carbon p-4 focus:outline-none"
          data-testid="zenith-notification-center"
        >
          <Dialog.Title className="font-display text-lg text-white">{t("zenith", "notifications")}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-white/60">
            {t("zenith", "activityCenter")}
          </Dialog.Description>
          <div className="mt-4">
            {load.status === "loading" || load.status === "idle" ? (
              <p className="text-sm text-white/55" role="status">…</p>
            ) : null}
            {load.status === "error" ? (
              <p className="text-sm text-white/70" role="alert">{t("zenith", "noAlerts")}</p>
            ) : null}
            {load.status === "ready" && load.rows.length === 0 ? (
              <p className="text-sm text-white/70" data-testid="notification-center-empty">
                {t("zenith", "noAlerts")}
              </p>
            ) : null}
            {load.status === "ready" && load.rows.length > 0 ? (
              <ul className="space-y-2">
                {load.rows.map((row) => (
                  <li key={row.id} className="rounded-2xl border border-white/10 p-3">
                    <p className="text-sm font-semibold text-white">{row.title}</p>
                    <p className="text-sm text-white/70">{row.body}</p>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <Link href="/notifications" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-eos-voltline" onClick={() => setOpen(false)}>
            {t("zenith", "notifications")}
          </Link>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
