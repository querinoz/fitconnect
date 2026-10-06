"use client";

import { AlertTriangle, Flame, Heart, Activity, CloudSun, MapPin, Bike, Bus, Watch, ShieldAlert, Check, X, Camera } from "lucide-react";
import type { DataFreshness, CapabilityStatus } from "@fitconnect/types";

// ── Metric Card ──────────────────────────────────────────────────────────────

export function PersonaMetricCard({
  title,
  value,
  unit,
  source,
  freshness = "UNKNOWN",
  type = "calories"
}: {
  title: string;
  value: number | string | null | undefined;
  unit: string;
  source?: string;
  freshness?: DataFreshness;
  type?: "calories" | "heartRate" | "readiness";
}) {
  const icon =
    type === "calories" ? (
      <Flame className="h-5 w-5 text-[#C8FF00]" />
    ) : type === "heartRate" ? (
      <Heart className="h-5 w-5 text-[#FF3A5C]" />
    ) : (
      <Activity className="h-5 w-5 text-[#3CD7FF]" />
    );

  const isUnavailable = value === null || value === undefined;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#070B14]/80 p-4 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between text-xs text-eos-on-surface-subtle">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-medium tracking-wide uppercase">{title}</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider ${
            freshness === "LIVE"
              ? "bg-[#C8FF00]/15 text-[#C8FF00] border border-[#C8FF00]/30"
              : freshness === "RECENT"
                ? "bg-[#3CD7FF]/15 text-[#3CD7FF] border border-[#3CD7FF]/30"
                : "bg-white/10 text-eos-on-surface-subtle"
          }`}
        >
          {freshness}
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-3xl font-extrabold tracking-tight font-mono text-white">
          {isUnavailable ? "Indisponível" : value}
        </span>
        {!isUnavailable && <span className="text-sm font-semibold text-[#C8FF00]">{unit}</span>}
      </div>

      {source && (
        <div className="mt-2 text-[11px] text-eos-on-surface-muted">
          Origem: <span className="font-medium text-white">{source}</span>
        </div>
      )}
    </div>
  );
}

// ── Weather Card ─────────────────────────────────────────────────────────────

export function PersonaWeatherCard({
  spotName,
  tempC,
  humidity,
  windKmh,
  rainProb,
  recommendation
}: {
  spotName: string;
  tempC: number;
  humidity: number;
  windKmh: number;
  rainProb: number;
  recommendation?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#3CD7FF]/25 bg-[#070B14]/85 p-4 shadow-xl backdrop-blur-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CloudSun className="h-5 w-5 text-[#3CD7FF]" />
          <span className="text-sm font-semibold text-white">{spotName}</span>
        </div>
        <span className="text-2xl font-bold font-mono text-[#3CD7FF]">{tempC}°C</span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-2 text-center text-xs">
        <div>
          <span className="text-eos-on-surface-subtle block">Umidade</span>
          <span className="font-semibold text-white">{humidity}%</span>
        </div>
        <div>
          <span className="text-eos-on-surface-subtle block">Vento</span>
          <span className="font-semibold text-white">{windKmh} km/h</span>
        </div>
        <div>
          <span className="text-eos-on-surface-subtle block">Chuva</span>
          <span className="font-semibold text-white">{rainProb}%</span>
        </div>
      </div>

      {recommendation && (
        <p className="mt-2.5 text-xs text-[#C8FF00] font-medium leading-relaxed bg-[#C8FF00]/10 p-2 rounded-lg border border-[#C8FF00]/20">
          {recommendation}
        </p>
      )}
    </div>
  );
}

// ── Spot Card ────────────────────────────────────────────────────────────────

export function PersonaSpotCard({
  name,
  sport,
  distanceKm,
  surface,
  spotKind = "MASTER"
}: {
  name: string;
  sport: string;
  distanceKm: number;
  surface: string;
  spotKind?: "MASTER" | "SECRET" | "STANDARD";
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#070B14]/80 p-4 shadow-xl backdrop-blur-md">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-[#C8FF00]" />
          <div>
            <h4 className="text-sm font-semibold text-white">{name}</h4>
            <span className="text-xs text-eos-on-surface-subtle">{sport} • {distanceKm} km</span>
          </div>
        </div>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
            spotKind === "MASTER"
              ? "bg-[#C8FF00]/20 text-[#C8FF00] border border-[#C8FF00]/40"
              : spotKind === "SECRET"
                ? "bg-[#6C63FF]/20 text-[#6C63FF] border border-[#6C63FF]/40"
                : "bg-white/10 text-eos-on-surface"
          }`}
        >
          {spotKind} SPOT
        </span>
      </div>
      <div className="mt-2.5 text-xs text-eos-on-surface-muted">
        Superfície: <span className="font-medium text-white">{surface}</span>
      </div>
    </div>
  );
}

// ── Transport Card ───────────────────────────────────────────────────────────

export function PersonaTransportCard({
  routes
}: {
  routes: Array<{ mode: string; durationMin: number; description?: string }>;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#070B14]/80 p-4 shadow-xl backdrop-blur-md">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-eos-on-surface-subtle mb-3">
        Rotas de Deslocamento
      </h4>
      <div className="space-y-2">
        {routes.map((r, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-xl bg-white/5 p-2.5">
            <div className="flex items-center gap-2.5">
              {r.mode === "CYCLING" ? (
                <Bike className="h-4 w-4 text-[#C8FF00]" />
              ) : (
                <Bus className="h-4 w-4 text-[#3CD7FF]" />
              )}
              <span className="text-xs font-medium text-white">
                {r.mode === "CYCLING" ? "Bicicleta" : "Transporte Público"}
              </span>
            </div>
            <span className="text-xs font-mono font-bold text-[#C8FF00]">{r.durationMin} min</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Device Card ──────────────────────────────────────────────────────────────

export function PersonaDeviceCard({
  manufacturer,
  model,
  platform,
  batteryLevel,
  status
}: {
  manufacturer: string;
  model: string;
  platform: string;
  batteryLevel?: number;
  status: CapabilityStatus;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#070B14]/80 p-3.5 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-[#C8FF00]">
          <Watch className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-white">{manufacturer} {model}</h4>
          <span className="text-xs text-eos-on-surface-subtle">{platform}</span>
        </div>
      </div>

      <div className="text-right">
        {batteryLevel != null && (
          <span className="text-xs font-mono font-bold text-white block">{batteryLevel}%</span>
        )}
        <span className="text-[10px] uppercase font-bold text-[#C8FF00] tracking-wider">
          {status}
        </span>
      </div>
    </div>
  );
}

// ── Action Confirmation Card ─────────────────────────────────────────────────

export function PersonaActionConfirmation({
  description,
  actionType,
  onConfirm,
  onReject
}: {
  description: string;
  actionType: string;
  onConfirm: () => void;
  onReject: () => void;
}) {
  return (
    <div className="rounded-2xl border border-[#C8FF00]/40 bg-[#070B14]/95 p-4 shadow-2xl backdrop-blur-xl">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#C8FF00]/20 text-[#C8FF00]">
          <Camera className="h-5 w-5" />
        </div>
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#C8FF00]">
            Confirmação de Ação Requerida
          </h4>
          <p className="mt-1 text-sm text-white font-medium">{description}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-2 justify-end">
        <button
          type="button"
          onClick={onReject}
          className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-eos-on-surface transition hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex items-center gap-1.5 rounded-xl bg-[#C8FF00] px-4 py-1.5 text-xs font-bold text-[#070B14] shadow-md transition hover:bg-[#d4ff4d]"
        >
          <Check className="h-3.5 w-3.5" />
          Confirmar e Iniciar
        </button>
      </div>
    </div>
  );
}

// ── SOS Emergency Screen Card ────────────────────────────────────────────────

export function PersonaSOSCard({
  countdownSec,
  emergencyNumber = null,
  availability = "NOT_CONFIGURED",
  onCancel,
  onCallNow
}: {
  countdownSec: number;
  emergencyNumber?: string | null;
  availability?: "NOT_CONFIGURED" | "AVAILABLE" | "UNKNOWN";
  onCancel: () => void;
  onCallNow: () => void;
}) {
  const configured = Boolean(emergencyNumber) && availability === "AVAILABLE";
  return (
    <div
      className="rounded-3xl border-2 border-[#FF3A5C] bg-[#070B14] p-6 shadow-2xl text-center"
      data-testid="persona-sos-card"
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FF3A5C]/20 text-[#FF3A5C] animate-pulse">
        <ShieldAlert className="h-9 w-9" />
      </div>

      <h3 className="mt-4 text-xl font-black uppercase tracking-wide text-white">
        Emergência
      </h3>
      <p className="mt-1 text-xs text-[#FF3A5C] font-semibold" data-testid="persona-sos-status">
        {configured
          ? `Número configurado: ${emergencyNumber}. Nenhuma ligação automática.`
          : "NOT_CONFIGURED. País ou permissão desconhecidos. Nenhuma ligação foi feita."}
      </p>

      {configured ? (
        <div className="my-6">
          <span className="text-6xl font-black font-mono text-[#FF3A5C]">
            {emergencyNumber}
          </span>
          <span className="sr-only">{countdownSec}</span>
        </div>
      ) : (
        <p className="my-6 text-sm text-eos-on-surface">
          Sem número de emergência para mostrar.
        </p>
      )}

      <div className="space-y-3">
        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-2xl border-2 border-white/30 bg-white/10 py-3.5 text-base font-bold text-white transition hover:bg-white/20 active:scale-98"
        >
          ESTOU BEM (CANCELAR)
        </button>

        <button
          type="button"
          onClick={onCallNow}
          disabled={!configured}
          className="w-full rounded-2xl bg-[#FF3A5C] py-3.5 text-base font-black text-white shadow-[0_0_25px_rgba(255,58,92,0.5)] transition hover:bg-[#ff5270] active:scale-98 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {configured ? `LIGAR NO MEU TELEFONE (${emergencyNumber})` : "LIGAÇÃO NOT_CONFIGURED"}
        </button>
      </div>
    </div>
  );
}
