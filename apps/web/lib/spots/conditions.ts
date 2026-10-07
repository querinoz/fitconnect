import {
  conditionCategory,
  EMPTY_IDEALS,
  presentConditions,
  type ConditionCategory,
  type ConditionView,
  type ForecastSample,
  type SpotIdeals
} from "./condition-rules";

const CACHE_MS = 30 * 60 * 1000;

type CachedForecast = { storedAt: number; sample: ForecastSample };

const cache = new Map<string, CachedForecast>();

type MarineCurrent = {
  time?: string;
  wave_height?: number | null;
  wave_period?: number | null;
  wave_direction?: number | null;
};

type WindCurrent = {
  time?: string;
  temperature_2m?: number | null;
  precipitation?: number | null;
  wind_speed_10m?: number | null;
  wind_direction_10m?: number | null;
};

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

async function readJson(url: string): Promise<unknown | null> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

export async function fetchOpenMeteo(
  lat: number,
  lng: number,
  category: ConditionCategory
): Promise<ForecastSample | null> {
  if (category === "indoor") return null;
  const current =
    category === "outdoor"
      ? "temperature_2m,precipitation,wind_speed_10m,wind_direction_10m"
      : "wind_speed_10m,wind_direction_10m";
  const windUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=${current}&wind_speed_unit=kmh&timezone=UTC`;
  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}` +
    `&current=wave_height,wave_period,wave_direction&timezone=UTC`;
  const [marineBody, windBody] = await Promise.all([
    category === "marine" ? readJson(marineUrl) : Promise.resolve(null),
    readJson(windUrl)
  ]);
  const marine = (marineBody as { current?: MarineCurrent } | null)?.current;
  const wind = (windBody as { current?: WindCurrent } | null)?.current;
  if (!marine && !wind) return null;
  const observedAt = wind?.time ?? marine?.time ?? null;
  return {
    waveHeightM: category === "marine" ? num(marine?.wave_height) : null,
    wavePeriodS: category === "marine" ? num(marine?.wave_period) : null,
    swellDirDeg: category === "marine" ? num(marine?.wave_direction) : null,
    windSpeedKmh: num(wind?.wind_speed_10m),
    windDirDeg: num(wind?.wind_direction_10m),
    temperatureC: category === "outdoor" ? num(wind?.temperature_2m) : null,
    precipitationMm: category === "outdoor" ? num(wind?.precipitation) : null,
    observedAt
  };
}

export async function loadSpotConditions(input: {
  lat: number;
  lng: number;
  ideals?: SpotIdeals;
  sportKey?: string;
  facilities?: Record<string, unknown> | null;
  now?: Date;
}): Promise<ConditionView> {
  const now = input.now ?? new Date();
  const category = conditionCategory(input.sportKey ?? "", input.facilities);
  if (category === "indoor") {
    return presentConditions(input.ideals ?? EMPTY_IDEALS, null, now, category);
  }
  const key = `${category}:${input.lat.toFixed(2)},${input.lng.toFixed(2)}`;
  const hit = cache.get(key);
  let sample: ForecastSample | null = null;
  if (hit && now.getTime() - hit.storedAt < CACHE_MS) {
    sample = hit.sample;
  } else {
    sample = await fetchOpenMeteo(input.lat, input.lng, category);
    if (sample) cache.set(key, { storedAt: now.getTime(), sample });
  }
  return presentConditions(input.ideals ?? EMPTY_IDEALS, sample, now, category);
}

export function clearConditionCache(): void {
  cache.clear();
}
