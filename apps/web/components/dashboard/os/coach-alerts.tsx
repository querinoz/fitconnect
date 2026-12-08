import { Button } from "@/components/ui/button";

export type CoachAlert = {
  level: "red" | "yellow" | "green";
  athlete: string;
  msg: string;
  action: string;
};

const CONFIG = {
  red: {
    border: "border-signal-500/30",
    bg: "bg-signal-500/6",
    dot: "bg-signal-500",
    text: "text-signal-500"
  },
  yellow: {
    border: "border-amber-400/30",
    bg: "bg-amber-400/6",
    dot: "bg-amber-400",
    text: "text-amber-400"
  },
  green: {
    border: "border-lime-500/30",
    bg: "bg-lime-500/6",
    dot: "bg-lime-500",
    text: "text-lime-400"
  }
};

/** Only shows alerts that were passed in — never invents athletes or HRV deltas. */
export function AlertCards({ alerts = [] }: { alerts?: CoachAlert[] }) {
  if (alerts.length === 0) {
    return (
      <p className="eos-surface-plate mb-6 p-4 text-sm text-ink-400" data-testid="coach-alerts-empty" data-glass="1">
        No roster alerts yet. Recovery flags appear when athlete wearables send HRV and sleep — we never invent those
        signals.
      </p>
    );
  }
  return (
    <div className="mb-6 grid gap-3 md:grid-cols-3" data-testid="coach-alerts">
      {alerts.map((a) => {
        const config = CONFIG[a.level];
        return (
          <div key={`${a.athlete}-${a.msg}`} className={`rounded-xl border ${config.border} ${config.bg} p-4`}>
            <div className="mb-1.5 flex items-center gap-1.5">
              <div className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
              <p className={`text-xs font-bold ${config.text}`}>{a.athlete}</p>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-ink-400">{a.msg}</p>
            <Button size="sm" variant="outline" type="button" className={`border-ink-700 text-xs ${config.text} hover:bg-ink-800`}>
              {a.action}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

export function PayoutSummary({ netPayout }: { netPayout?: string }) {
  return (
    <div className="eos-surface-plate p-5" data-testid="coach-payout-summary" data-glass="1">
      <h3 className="font-display text-sm font-bold text-ink-100">Payout Summary</h3>
      <p className="mt-2 text-sm text-ink-400">
        {netPayout && netPayout !== "—"
          ? `Recorded take-home ${netPayout}.`
          : "Stripe Connect is not live in this environment. Earnings stay blank until keys are configured."}
      </p>
    </div>
  );
}
