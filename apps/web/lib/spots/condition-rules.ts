/**
 * Spot condition labels.
 *
 * GOOD / FAIR / POOR compare a fresh forecast with sourced ideals on that spot
 * (ideal wave band, best swell degrees, best wind degrees). Missing ideals are
 * not filled in. The label is then UNAVAILABLE.
 *
 * DANGEROUS is used only when the spot has a sourced hazard threshold and the
 * forecast meets it.
 *
 * Direction bands (product rule, not a spot fact): within 45° of the sourced
 * ideal is GOOD, within 90° is FAIR, otherwise POOR.
 * Wave-height band: inside the sourced min/max is GOOD; within 30% of that
 * span outside the band is FAIR; otherwise POOR.
 * If any compared part is POOR, the label is POOR. If every compared part is
 * GOOD, the label is GOOD. Otherwise FAIR.
 *
 * A forecast older than 3 hours, or a failed fetch, is not labelled and is not
 * shown as numbers.
 */

export const CONDITION_MAX_AGE_MS = 3 * 60 * 60 * 1000;

export const QUALITY_LABELS = ["GOOD", "FAIR", "POOR", "DANGEROUS", "UNAVAILABLE"] as const;
export type QualityLabel = (typeof QUALITY_LABELS)[number];

export type SpotIdeals = {
  idealWaveMinM: number | null;
  idealWaveMaxM: number | null;
  bestSwellDeg: number | null;
  bestWindDeg: number | null;
  hazardWaveM: number | null;
  hazardWindKmh: number | null;
};

export type ForecastSample = {
  waveHeightM: number | null;
  wavePeriodS: number | null;
  swellDirDeg: number | null;
  windSpeedKmh: number | null;
  windDirDeg: number | null;
  /** ISO time from the provider. Null when that source did not answer. */
  observedAt: string | null;
};

export const EMPTY_IDEALS: SpotIdeals = {
  idealWaveMinM: null,
  idealWaveMaxM: null,
  bestSwellDeg: null,
  bestWindDeg: null,
  hazardWaveM: null,
  hazardWindKmh: null
};

const CARDINALS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function windCardinal(deg: number | null): string | null {
  if (deg == null || !Number.isFinite(deg)) return null;
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return CARDINALS[index] ?? null;
}

export function angularDistanceDeg(a: number, b: number): number {
  const raw = Math.abs(a - b) % 360;
  return raw > 180 ? 360 - raw : raw;
}

export function forecastIsFresh(observedAt: string | null, now: Date): boolean {
  if (!observedAt) return false;
  const iso = /Z$|[+-]\d{2}:\d{2}$/.test(observedAt) ? observedAt : `${observedAt}Z`;
  const at = Date.parse(iso);
  if (!Number.isFinite(at)) return false;
  const age = now.getTime() - at;
  if (age < -5 * 60 * 1000) return false;
  return age <= CONDITION_MAX_AGE_MS;
}

type Part = "GOOD" | "FAIR" | "POOR";

function heightPart(height: number, min: number, max: number): Part {
  if (height >= min && height <= max) return "GOOD";
  const span = Math.max(max - min, 0.1);
  if (height >= min - span * 0.3 && height <= max + span * 0.3) return "FAIR";
  return "POOR";
}

function directionPart(actual: number, ideal: number): Part {
  const delta = angularDistanceDeg(actual, ideal);
  if (delta <= 45) return "GOOD";
  if (delta <= 90) return "FAIR";
  return "POOR";
}

export function labelConditions(ideals: SpotIdeals, forecast: ForecastSample, now: Date): QualityLabel {
  if (!forecastIsFresh(forecast.observedAt, now)) return "UNAVAILABLE";
  if (
    ideals.hazardWaveM != null &&
    forecast.waveHeightM != null &&
    forecast.waveHeightM >= ideals.hazardWaveM
  ) {
    return "DANGEROUS";
  }
  if (
    ideals.hazardWindKmh != null &&
    forecast.windSpeedKmh != null &&
    forecast.windSpeedKmh >= ideals.hazardWindKmh
  ) {
    return "DANGEROUS";
  }

  const parts: Part[] = [];
  if (ideals.idealWaveMinM != null && ideals.idealWaveMaxM != null && forecast.waveHeightM != null) {
    parts.push(heightPart(forecast.waveHeightM, ideals.idealWaveMinM, ideals.idealWaveMaxM));
  }
  if (ideals.bestSwellDeg != null && forecast.swellDirDeg != null) {
    parts.push(directionPart(forecast.swellDirDeg, ideals.bestSwellDeg));
  }
  if (ideals.bestWindDeg != null && forecast.windDirDeg != null) {
    parts.push(directionPart(forecast.windDirDeg, ideals.bestWindDeg));
  }
  if (parts.length === 0) return "UNAVAILABLE";
  if (parts.some((part) => part === "POOR")) return "POOR";
  if (parts.every((part) => part === "GOOD")) return "GOOD";
  return "FAIR";
}

export function oneDecimal(value: number): string {
  return (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, "");
}

export type ConditionView = {
  status: "READY" | "UNAVAILABLE";
  label: QualityLabel;
  waveHeightM: number | null;
  wavePeriodS: number | null;
  windSpeedKmh: number | null;
  windCardinal: string | null;
  observedAt: string | null;
  source: "open-meteo";
};

export function presentConditions(
  ideals: SpotIdeals,
  forecast: ForecastSample | null,
  now: Date
): ConditionView {
  if (!forecast || !forecastIsFresh(forecast.observedAt, now)) {
    return {
      status: "UNAVAILABLE",
      label: "UNAVAILABLE",
      waveHeightM: null,
      wavePeriodS: null,
      windSpeedKmh: null,
      windCardinal: null,
      observedAt: forecast?.observedAt ?? now.toISOString(),
      source: "open-meteo"
    };
  }
  const label = labelConditions(ideals, forecast, now);
  return {
    status: "READY",
    label,
    waveHeightM: forecast.waveHeightM,
    wavePeriodS: forecast.wavePeriodS,
    windSpeedKmh: forecast.windSpeedKmh,
    windCardinal: windCardinal(forecast.windDirDeg),
    observedAt: forecast.observedAt,
    source: "open-meteo"
  };
}

export function formatSpotLine(input: {
  sportKey: string;
  name: string;
  breakType?: string | null;
  bottom?: string | null;
  conditions: ConditionView;
}): string {
  const parts = [input.sportKey.trim().toUpperCase(), input.name.trim()];
  const conditions = input.conditions;
  if (conditions.status === "READY") {
    if (conditions.waveHeightM != null) parts.push(`Waves ${oneDecimal(conditions.waveHeightM)} m`);
    if (conditions.wavePeriodS != null) parts.push(`Period ${oneDecimal(conditions.wavePeriodS)} s`);
    if (conditions.windCardinal && conditions.windSpeedKmh != null) {
      parts.push(`Wind ${conditions.windCardinal} ${oneDecimal(conditions.windSpeedKmh)} km/h`);
    }
  }
  const place = [input.breakType, input.bottom].filter((part): part is string => Boolean(part && part.trim()));
  if (place.length) parts.push(place.join(", "));
  parts.push(conditions.label);
  if (
    conditions.observedAt &&
    (conditions.status === "UNAVAILABLE" || conditions.label === "UNAVAILABLE")
  ) {
    parts.push(conditions.observedAt);
  }
  return parts.join(" · ");
}
