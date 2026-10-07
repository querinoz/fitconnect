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
  temperatureC: number | null;
  precipitationMm: number | null;
  /** ISO time from the provider. Null when that source did not answer. */
  observedAt: string | null;
};

/**
 * Marine numbers only for water sports that already exist on the spot list.
 * SWIMMING stays off this list: open water is SWIM_OPEN. A pool is not a break.
 */
export const MARINE_SPORTS = [
  "SURF",
  "KITESURF",
  "WINDSURF",
  "SAIL",
  "ROWING",
  "ROW",
  "SWIM_OPEN",
  "PADDLE"
] as const;

export type ConditionCategory = "marine" | "outdoor" | "indoor";

function facilityTag(facilities: Record<string, unknown> | null | undefined, key: string): string {
  const value = facilities?.[key];
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

/** Indoor only when an OSM tag says so. A gym name alone is not enough. */
export function isIndoorPlace(facilities: Record<string, unknown> | null | undefined): boolean {
  const indoor = facilityTag(facilities, "osm_indoor");
  const location = facilityTag(facilities, "osm_location");
  const covered = facilityTag(facilities, "osm_covered");
  const leisure = facilityTag(facilities, "osm_leisure");
  if (indoor === "yes" || indoor === "room") return true;
  if (location === "indoor") return true;
  if (
    covered === "yes" &&
    (leisure === "swimming_pool" || leisure === "fitness_centre" || leisure === "sports_centre")
  ) {
    return true;
  }
  return false;
}

export function conditionCategory(
  sportKey: string,
  facilities?: Record<string, unknown> | null
): ConditionCategory {
  const sport = sportKey.trim().toUpperCase();
  if ((MARINE_SPORTS as readonly string[]).includes(sport)) return "marine";
  if (isIndoorPlace(facilities)) return "indoor";
  return "outdoor";
}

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

export function labelConditions(
  ideals: SpotIdeals,
  forecast: ForecastSample,
  now: Date,
  category: ConditionCategory = "marine"
): QualityLabel {
  if (category === "indoor") return "UNAVAILABLE";
  if (!forecastIsFresh(forecast.observedAt, now)) return "UNAVAILABLE";
  if (
    category === "marine" &&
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
  if (
    category === "marine" &&
    ideals.idealWaveMinM != null &&
    ideals.idealWaveMaxM != null &&
    forecast.waveHeightM != null
  ) {
    parts.push(heightPart(forecast.waveHeightM, ideals.idealWaveMinM, ideals.idealWaveMaxM));
  }
  if (category === "marine" && ideals.bestSwellDeg != null && forecast.swellDirDeg != null) {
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
  category: ConditionCategory;
  label: QualityLabel;
  waveHeightM: number | null;
  wavePeriodS: number | null;
  windSpeedKmh: number | null;
  windCardinal: string | null;
  temperatureC: number | null;
  precipitationMm: number | null;
  indoor: boolean;
  observedAt: string | null;
  source: "open-meteo" | "none";
};

export type SpotLineLabels = {
  waves: string;
  period: string;
  wind: string;
  temperature: string;
  precipitation: string;
  indoor: string;
  quality: Record<QualityLabel, string>;
  surfaces: Record<string, string>;
};

export const ENGLISH_LINE_LABELS: SpotLineLabels = {
  waves: "Waves",
  period: "Period",
  wind: "Wind",
  temperature: "Temperature",
  precipitation: "Precipitation",
  indoor: "Indoor",
  quality: {
    GOOD: "Good",
    FAIR: "Fair",
    POOR: "Poor",
    DANGEROUS: "Dangerous",
    UNAVAILABLE: "Unavailable"
  },
  surfaces: {
    tartan: "tartan",
    sand: "sand",
    concrete: "concrete",
    artificial_turf: "artificial turf",
    grass: "grass",
    paved: "paved",
    ground: "ground",
    dirt: "dirt",
    asphalt: "asphalt",
    compacted: "compacted",
    water: "water",
    "concrete:plates": "concrete plates",
    unpaved: "unpaved",
    gravel: "gravel"
  }
};

/** Clock time for the forecast, in the viewer's locale and timezone. Never the raw ISO string. */
export function formatObservedClock(iso: string, locale: string, timeZone: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const formatted = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone
  }).format(date);
  return formatted.replace(/\u202f/g, " ").trim();
}

function lineLabels(override?: Partial<SpotLineLabels> & { quality?: Partial<Record<QualityLabel, string>> }): SpotLineLabels {
  return {
    ...ENGLISH_LINE_LABELS,
    ...override,
    quality: { ...ENGLISH_LINE_LABELS.quality, ...override?.quality },
    surfaces: { ...ENGLISH_LINE_LABELS.surfaces, ...override?.surfaces }
  };
}

function surfaceWord(raw: string | null | undefined, surfaces: Record<string, string>): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  return surfaces[trimmed.toLowerCase()] ?? trimmed;
}

function emptyView(category: ConditionCategory, observedAt: string | null, indoor: boolean): ConditionView {
  return {
    status: "UNAVAILABLE",
    category,
    label: "UNAVAILABLE",
    waveHeightM: null,
    wavePeriodS: null,
    windSpeedKmh: null,
    windCardinal: null,
    temperatureC: null,
    precipitationMm: null,
    indoor,
    observedAt,
    source: category === "indoor" ? "none" : "open-meteo"
  };
}

export function presentConditions(
  ideals: SpotIdeals,
  forecast: ForecastSample | null,
  now: Date,
  category: ConditionCategory = "marine"
): ConditionView {
  if (category === "indoor") {
    return {
      ...emptyView("indoor", null, true),
      status: "READY"
    };
  }
  if (!forecast || !forecastIsFresh(forecast.observedAt, now)) {
    return emptyView(category, forecast?.observedAt ?? now.toISOString(), false);
  }
  const label = labelConditions(ideals, forecast, now, category);
  const marine = category === "marine";
  return {
    status: "READY",
    category,
    label,
    waveHeightM: marine ? forecast.waveHeightM : null,
    wavePeriodS: marine ? forecast.wavePeriodS : null,
    windSpeedKmh: forecast.windSpeedKmh,
    windCardinal: windCardinal(forecast.windDirDeg),
    temperatureC: marine ? null : forecast.temperatureC,
    precipitationMm: marine ? null : forecast.precipitationMm,
    indoor: false,
    observedAt: forecast.observedAt,
    source: "open-meteo"
  };
}

export function formatSpotLine(input: {
  sportKey: string;
  sportName?: string | null;
  name: string;
  breakType?: string | null;
  bottom?: string | null;
  conditions: ConditionView;
  labels?: Partial<SpotLineLabels> & { quality?: Partial<Record<QualityLabel, string>> };
  /** Already formatted in the viewer's locale and timezone. */
  observedClock?: string | null;
}): string {
  const labels = lineLabels(input.labels);
  const sport = (input.sportName ?? input.sportKey).trim();
  const parts = [sport, input.name.trim()];
  const conditions = input.conditions;
  if (conditions.category === "indoor" || conditions.indoor) {
    parts.push(labels.indoor);
  } else if (conditions.status === "READY" && conditions.category === "marine") {
    if (conditions.waveHeightM != null) parts.push(`${labels.waves} ${oneDecimal(conditions.waveHeightM)} m`);
    if (conditions.wavePeriodS != null) parts.push(`${labels.period} ${oneDecimal(conditions.wavePeriodS)} s`);
    if (conditions.windCardinal && conditions.windSpeedKmh != null) {
      parts.push(`${labels.wind} ${conditions.windCardinal} ${oneDecimal(conditions.windSpeedKmh)} km/h`);
    }
  } else if (conditions.status === "READY" && conditions.category === "outdoor") {
    if (conditions.temperatureC != null) parts.push(`${labels.temperature} ${oneDecimal(conditions.temperatureC)} °C`);
    if (conditions.precipitationMm != null) parts.push(`${labels.precipitation} ${oneDecimal(conditions.precipitationMm)} mm`);
    if (conditions.windCardinal && conditions.windSpeedKmh != null) {
      parts.push(`${labels.wind} ${conditions.windCardinal} ${oneDecimal(conditions.windSpeedKmh)} km/h`);
    }
  }
  const bottom = surfaceWord(input.bottom, labels.surfaces);
  const place = [input.breakType?.trim(), bottom].filter((part): part is string => Boolean(part));
  if (place.length) parts.push(place.join(", "));
  parts.push(labels.quality[conditions.label] ?? conditions.label);
  if (
    input.observedClock &&
    (conditions.status === "UNAVAILABLE" || conditions.label === "UNAVAILABLE")
  ) {
    parts.push(input.observedClock);
  }
  return parts.join(" · ");
}
