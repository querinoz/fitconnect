"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Watch, HeartPulse, Plug } from "lucide-react";
import { useLanguage } from "@/lib/i18n-provider";

type Lang3 = "pt" | "en" | "es";
const COPY = {
  pt: { title: "Perfil", athlete: "Atleta", coach: "Treinador", devices: "Liga os teus dispositivos", devicesSub: "Sincroniza treinos, sono e recuperação com dados reais.", wearable: "Wearable", health: "Saúde", apps: "Apps", connections: "Conexões", goals: "Metas", settings: "Definições", privacy: "Privacidade", sessions: "Sessões", athletes: "Atletas", earnings: "Receita", inbox: "Mensagens", workspace: "Espaço de trabalho", notifications: "Notificações" },
  en: { title: "Profile", athlete: "Athlete", coach: "Coach", devices: "Connect your devices", devicesSub: "Sync workouts, sleep and recovery with real data.", wearable: "Wearable", health: "Health", apps: "Apps", connections: "Connections", goals: "Goals", settings: "Settings", privacy: "Privacy", sessions: "Sessions", athletes: "Athletes", earnings: "Revenue", inbox: "Messages", workspace: "Workspace", notifications: "Notifications" },
  es: { title: "Perfil", athlete: "Atleta", coach: "Entrenador", devices: "Conecta tus dispositivos", devicesSub: "Sincroniza entrenos, sueño y recuperación con datos reales.", wearable: "Wearable", health: "Salud", apps: "Apps", connections: "Conexiones", goals: "Metas", settings: "Ajustes", privacy: "Privacidad", sessions: "Sesiones", athletes: "Atletas", earnings: "Ingresos", inbox: "Mensajes", workspace: "Espacio de trabajo", notifications: "Notificaciones" },
} as const;

export function useZenithProfileCopy() {
  const { lang } = useLanguage();
  const l: Lang3 = lang === "en" || lang === "es" ? lang : "pt";
  return COPY[l];
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
}

export function ZenithProfileBody({
  name,
  isCoach,
  detail,
  showDevices = true,
  rows,
  sectionTitle,
  children,
}: {
  name: string;
  isCoach?: boolean;
  detail?: string | null;
  showDevices?: boolean;
  rows: { href: string; label: string; testId: string }[];
  sectionTitle?: string;
  children?: ReactNode;
}) {
  const c = useZenithProfileCopy();
  const tiles = [
    { href: "/settings/wearables", label: c.wearable, Icon: Watch, id: "wearable" },
    { href: "/settings/wearables", label: c.health, Icon: HeartPulse, id: "health" },
    { href: "/settings/wearables", label: c.apps, Icon: Plug, id: "apps" },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6" data-testid="zenith-profile-body">
      <div className="space-y-4 lg:col-span-7" data-testid="zenith-profile-primary">
        <div className="eos-surface-plate flex items-center gap-4 p-4" data-testid="zenith-profile-identity" data-glass="1">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-eos-voltline text-lg font-bold text-black">
            {initials(name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold text-ink-50">{name}</p>
            <p className="truncate text-sm text-ink-300">{isCoach ? c.coach : c.athlete}{detail ? ` · ${detail}` : ""}</p>
          </div>
        </div>
        {showDevices ? (
          <div className="eos-surface-plate p-4" data-testid="zenith-profile-devices" data-glass="1">
            <p className="font-semibold text-ink-50">{c.devices}</p>
            <p className="mt-1 text-sm text-ink-300">{c.devicesSub}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {tiles.map(({ href, label, Icon, id }) => (
                <Link key={id} href={href} data-testid={`zenith-profile-tile-${id}`} className="flex min-h-11 flex-col items-center justify-center gap-2 rounded-xl bg-white/[0.04] px-2 py-3 text-sm text-ink-100 hover:bg-white/[0.08]">
                  <Icon className="h-5 w-5 text-eos-voltline" aria-hidden />
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <nav
        aria-label={sectionTitle ?? c.title}
        className="eos-surface-plate px-4 lg:col-span-5 lg:sticky lg:top-4"
        data-testid="zenith-profile-settings"
        data-glass="1"
      >
        {sectionTitle ? <p className="pt-4 text-xs font-semibold uppercase tracking-wider text-ink-300">{sectionTitle}</p> : null}
        <ul className="divide-y divide-white/10">
          {rows.map((r) => (
            <li key={r.testId}>
              <Link href={r.href} data-testid={r.testId} className="flex min-h-11 items-center justify-between py-3.5 font-medium text-ink-50 hover:text-eos-voltline">
                {r.label}
                <ChevronRight className="h-4 w-4 text-ink-300" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {children ? <div className="space-y-4 lg:col-span-12">{children}</div> : null}
    </div>
  );
}
