import { cn } from "@/lib/utils";

export type MetricAvailability = "AVAILABLE" | "MISSING" | "UNAVAILABLE" | "NOT_CONNECTED";

export type ZenithMetricProps = {
  label: string;
  value?: string | number | null;
  unit?: string;
  status?: MetricAvailability;
  className?: string;
};

/**
 * Displays a metric only when available. Never invents numbers for empty layout.
 */
export function ZenithMetric({
  label,
  value,
  unit,
  status = value == null || value === "" ? "MISSING" : "AVAILABLE",
  className
}: ZenithMetricProps) {
  const showValue = status === "AVAILABLE" && value != null && value !== "";
  return (
    <div className={cn("flex flex-col gap-0.5", className)} data-zenith-metric={status}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/45">
        {label}
      </span>
      {showValue ? (
        <span className="text-[1.75rem] font-bold tabular-nums text-white">
          {value}
          {unit ? (
            <span className="ml-1 text-sm font-medium text-white/55">{unit}</span>
          ) : null}
        </span>
      ) : (
        <span className="text-sm font-semibold uppercase tracking-wide text-white/40">
          {status}
        </span>
      )}
    </div>
  );
}
