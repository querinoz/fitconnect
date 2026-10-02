"use client";

import Link from "next/link";
import { listSports, gpsSupported } from "@/lib/sport-intelligence/sport-registry";
import type { TodaySportEngineState } from "@/lib/train/use-today-sport-engine";

/**
 * TRAIN "…" detail panel for today's session: the explainable engine output
 * (what / why / data / confidence), blocks, confirm-only adaptation and domain links.
 * State comes from useTodaySportEngine — the Zenith cards and this panel share one source.
 */
export function TodaySessionDetails({ engine }: { engine: TodaySportEngineState }) {
  const { card, adaptation, adaptationConfirmed, fuel, sportId } = engine;
  return (
    <section
      id="train-today-details"
      className="zenith-card space-y-4 p-4"
      data-testid="today-session-details"
      aria-label="Session details"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Meta label="SPORT" value={listSports().find((s) => s.id === card.sportId)?.label ?? card.sportId} />
        <Meta label="SESSION TYPE" value={card.session.sessionType.replace(/_/g, " ")} />
        <Meta label="INTENT" value={card.session.intent} />
        <Meta
          label="READINESS"
          value={
            card.readinessState === "AVAILABLE" && card.readinessScore != null
              ? String(card.readinessScore)
              : card.readinessState
          }
        />
        <Meta label="TRAINING LOAD" value={card.trainingLoadLabel} />
        <Meta label="DURATION" value={`${card.session.durationMin} min`} />
        <Meta label="ADAPTED" value={card.adapted ? "Yes" : "Catalog"} />
        <Meta label="CONFIDENCE" value={card.session.explanation.confidence} />
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <p className="eos-label-caps text-eos-telemetry">Session blocks</p>
        <ol className="mt-2 space-y-1 text-sm text-eos-on-surface">
          {card.session.blocks.map((b) => (
            <li key={b.id}>
              <span className="font-semibold text-eos-voltline">{b.kind}</span>
              {" · "}
              {b.title}
              {b.durationMin != null ? ` · ${b.durationMin} min` : null}
            </li>
          ))}
        </ol>
      </div>

      <div className="space-y-1 text-sm text-eos-on-surface-muted">
        <p>
          <span className="font-semibold text-eos-on-surface">WHY: </span>
          {card.session.explanation.why}
        </p>
        <p>
          <span className="font-semibold text-eos-on-surface">DATA: </span>
          {card.session.explanation.dataUsed.join(" · ")}
        </p>
      </div>

      <div
        className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2"
        data-testid="train-adaptation-confirm"
      >
        <p className="eos-label-caps text-eos-telemetry">ADAPTATION · CONFIRM ONLY</p>
        <p className="text-sm">
          <span className="font-semibold">WHAT: </span>
          {adaptation.what}
        </p>
        <p className="text-sm text-eos-on-surface-muted">
          <span className="font-semibold text-eos-on-surface">WHY: </span>
          {adaptation.why}
        </p>
        <p className="text-sm text-eos-on-surface-muted">
          <span className="font-semibold text-eos-on-surface">DATA: </span>
          {adaptation.data.join(" · ")}
        </p>
        <p className="text-sm">
          <span className="font-semibold">CONFIDENCE: </span>
          {adaptation.confidence}
        </p>
        <p className="text-xs text-eos-on-surface-muted">
          {adaptationConfirmed
            ? `Confirmed for this session · ${adaptation.action} (not auto-applied)`
            : "Not applied until you confirm. Auto-apply is forbidden."}
        </p>
        {adaptation.action !== "KEEP" ? (
          <button
            type="button"
            className="min-h-11 rounded-full border border-eos-voltline px-4 text-xs font-bold uppercase tracking-wide text-eos-voltline disabled:opacity-50"
            disabled={adaptationConfirmed}
            onClick={engine.confirmAdaptation}
          >
            {adaptationConfirmed ? "Confirmed" : "Confirm adaptation"}
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3" data-testid="train-domain-ctas">
        <Link
          href="/nutrition"
          className="min-h-11 rounded-full border border-eos-outline px-4 text-sm font-semibold uppercase tracking-wide text-eos-on-surface inline-flex items-center"
        >
          Open nutrition
          {fuel?.kcal != null ? ` · ${fuel.kcal} kcal EST` : ""}
        </Link>
        {gpsSupported(sportId) ? (
          <Link
            href="/map"
            className="min-h-11 rounded-full border border-eos-outline px-4 text-sm font-semibold uppercase tracking-wide text-eos-on-surface inline-flex items-center"
            data-testid="train-open-routes"
          >
            Open routes
          </Link>
        ) : null}
      </div>
    </section>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 px-3 py-2">
      <p className="eos-label-caps text-[10px] text-eos-on-surface-muted">{label}</p>
      <p className="mt-1 text-sm font-semibold capitalize text-eos-on-surface">{value}</p>
    </div>
  );
}
