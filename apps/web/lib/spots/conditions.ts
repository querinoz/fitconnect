import {
  EMPTY_IDEALS,
  presentConditions,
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

export async function fetchOpenMeteo(lat: number, lng: number): Promise<ForecastSample | null> {
  const marineUrl =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}` +
    `&current=wave_height,wave_period,wave_direction&timezone=UTC`;
  const windUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh&timezone=UTC`;
  const [marineBody, windBody] = await Promise.all([readJson(marineUrl), readJson(windUrl)]);
  const marine = (marineBody as { current?: MarineCurrent } | null)?.current;
  const wind = (windBody as { current?: WindCurrent } | null)?.current;
  if (!marine && !wind) return null;
  const observedAt = marine?.time ?? wind?.time ?? null;
  return {
    waveHeightM: num(marine?.wave_height),
    wavePeriodS: num(marine?.wave_period),
    swellDirDeg: num(marine?.wave_direction),
    windSpeedKmh: num(wind?.wind_speed_10m),
    windDirDeg: num(wind?.wind_direction_10m),
    observedAt
  };
}

export async function loadSpotConditions(input: {
  lat: number;
  lng: number;
  ideals?: SpotIdeals;
  now?: Date;
}): Promise<ConditionView> {
  const now = input.now ?? new Date();
  const key = `${input.lat.toFixed(2)},${input.lng.toFixed(2)}`;
  const hit = cache.get(key);
  let sample: ForecastSample | null = null;
  if (hit && now.getTime() - hit.storedAt < CACHE_MS) {
    sample = hit.sample;
  } else {
    sample = await fetchOpenMeteo(input.lat, input.lng);
    if (sample) cache.set(key, { storedAt: now.getTime(), sample });
  }
  return presentConditions(input.ideals ?? EMPTY_IDEALS, sample, now);
}

export function clearConditionCache(): void {
  cache.clear();
}
