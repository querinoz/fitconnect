import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CANONICAL_SPORTS } from "@fitconnect/types";
import { ptSpot, ptSpotSport, ptSpotSurface } from "@/lib/i18n/locales/spot";
import {
  conditionCategory,
  formatObservedClock,
  formatSpotLine,
  labelConditions,
  presentConditions,
  windCardinal,
  type ForecastSample,
  type QualityLabel,
  type SpotIdeals
} from "./condition-rules";
import {
  isPublicMapSpot,
  ownedDetailCoordinates,
  parseCreateSpot,
  secretPublicCoordinate
} from "./create-spot";
import { isSpotSport, SPOT_SPORT_OPTIONS } from "./spot-sports";

const NOW = new Date("2026-10-07T12:00:00Z");

const FRESH: ForecastSample = {
  waveHeightM: 1.4,
  wavePeriodS: 10,
  swellDirDeg: 270,
  windSpeedKmh: 15,
  windDirDeg: 90,
  temperatureC: null,
  precipitationMm: null,
  observedAt: "2026-10-07T11:00:00Z"
};

const EMPTY: SpotIdeals = {
  idealWaveMinM: null,
  idealWaveMaxM: null,
  bestSwellDeg: null,
  bestWindDeg: null,
  hazardWaveM: null,
  hazardWindKmh: null
};

const IDEALS: SpotIdeals = {
  idealWaveMinM: 1,
  idealWaveMaxM: 2,
  bestSwellDeg: 280,
  bestWindDeg: 80,
  hazardWaveM: 4,
  hazardWindKmh: 70
};

describe("add-spot flow", () => {
  it("accepts a canonical sport and holds the submission for moderation", () => {
    const parsed = parseCreateSpot({
      confirm: true,
      name: "Praia do CDS",
      sportKey: "SURF",
      description: "Sand bank",
      visibility: "public",
      approxLat: 38.6448,
      approxLng: -9.242
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.moderationState).toBe("PENDING_REVIEW");
    expect(parsed.certificationStatus).toBe("UNVERIFIED");
    expect(parsed.dbVisibility).toBe("PUBLIC");
    expect(parsed.exactLat).toBeNull();
    expect(isPublicMapSpot({
      visibility: parsed.dbVisibility,
      moderation_state: parsed.moderationState,
      is_secret: parsed.isSecret,
      spot_kind: parsed.spotKind
    })).toBe(false);
  });

  it("rejects sports that are not in the registry", () => {
    expect(isSpotSport("BODYBOARD")).toBe(false);
    expect(isSpotSport("SURF")).toBe(true);
    expect(isSpotSport("CLIMBING")).toBe(true);
    expect(isSpotSport("KITESURF")).toBe(true);
    expect((CANONICAL_SPORTS as readonly string[]).includes("SURF")).toBe(true);
    const parsed = parseCreateSpot({
      confirm: true,
      name: "Invented",
      sportKey: "BODYBOARD",
      approxLat: 38.6,
      approxLng: -9.2
    });
    expect(parsed.ok).toBe(false);
  });

  it("rejects a self-granted MASTER certification", () => {
    const parsed = parseCreateSpot({
      confirm: true,
      name: "Secret ledge",
      sportKey: "CLIMBING",
      moderationState: "VERIFIED",
      approxLat: 38.7,
      approxLng: -9.2
    });
    expect(parsed.ok).toBe(false);
    if (parsed.ok) return;
    expect(parsed.status).toBe(403);
  });
});

describe("moderation", () => {
  it("shows community-verified public spots and hides pending, private, and secret rows", () => {
    expect(isPublicMapSpot({
      visibility: "PUBLIC",
      moderation_state: "COMMUNITY_VERIFIED",
      is_secret: false,
      spot_kind: "STANDARD"
    })).toBe(true);
    expect(isPublicMapSpot({
      visibility: "PUBLIC",
      moderation_state: "PENDING_REVIEW",
      is_secret: false,
      spot_kind: "STANDARD"
    })).toBe(false);
    expect(isPublicMapSpot({
      visibility: "PRIVATE",
      moderation_state: "VERIFIED",
      is_secret: false,
      spot_kind: "STANDARD"
    })).toBe(false);
    expect(isPublicMapSpot({
      visibility: "PUBLIC",
      moderation_state: "VERIFIED",
      is_secret: true,
      spot_kind: "SECRET"
    })).toBe(false);
  });
});

describe("secret coordinate redaction", () => {
  it("never returns the exact pin, including to the owner", () => {
    const pin = { lat: 38.6448477, lng: -9.2419782 };
    const approx = secretPublicCoordinate(pin.lat, pin.lng);
    expect(approx.approxLat).not.toBe(pin.lat);
    expect(approx.approxLng).not.toBe(pin.lng);
    const parsed = parseCreateSpot({
      confirm: true,
      name: "Hidden",
      sportKey: "SURF",
      visibility: "secret",
      approxLat: pin.lat,
      approxLng: pin.lng
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.exactLat).toBe(pin.lat);
    expect(parsed.approxLat).toBe(approx.approxLat);
    expect(parsed.dbVisibility).toBe("PRIVATE");
    expect(parsed.spotKind).toBe("SECRET");
    const client = ownedDetailCoordinates({
      is_secret: true,
      spot_kind: "SECRET",
      exact_lat: parsed.exactLat,
      exact_lng: parsed.exactLng
    });
    expect(client.exactLatAuthorized).toBeNull();
    expect(client.exactLngAuthorized).toBeNull();
    expect(client.exactCoordinates).toBe("never");
    expect(JSON.stringify(client)).not.toContain(String(pin.lat));
  });
});

describe("condition labelling", () => {
  it("labels GOOD, FAIR, POOR, and DANGEROUS from sourced ideals", () => {
    expect(labelConditions(IDEALS, FRESH, NOW)).toBe("GOOD");
    expect(labelConditions(IDEALS, { ...FRESH, windDirDeg: 200 }, NOW)).toBe("POOR");
    expect(labelConditions(IDEALS, { ...FRESH, waveHeightM: 2.2 }, NOW)).toBe("FAIR");
    expect(labelConditions(IDEALS, { ...FRESH, waveHeightM: 4.2 }, NOW)).toBe("DANGEROUS");
  });

  it("stays UNAVAILABLE when ideals or the forecast are missing, and omits stale numbers", () => {
    expect(labelConditions({
      idealWaveMinM: null,
      idealWaveMaxM: null,
      bestSwellDeg: null,
      bestWindDeg: null,
      hazardWaveM: null,
      hazardWindKmh: null
    }, FRESH, NOW)).toBe("UNAVAILABLE");
    const stale = presentConditions(IDEALS, { ...FRESH, observedAt: "2026-10-07T08:00:00Z" }, NOW);
    expect(stale.status).toBe("UNAVAILABLE");
    expect(stale.waveHeightM).toBeNull();
    expect(windCardinal(180)).toBe("S");
    expect(windCardinal(315)).toBe("NW");
    const clock = formatObservedClock("2026-10-07T11:00:00Z", "pt-PT", "Europe/Lisbon");
    expect(clock).toBe("12:00");
    expect(formatObservedClock("2026-10-07T11:30:00Z", "pt-PT", "Europe/Lisbon")).toBe("12:30");
    const line = formatSpotLine({
      sportKey: "SURF",
      sportName: "Surf",
      name: "Praia do CDS",
      bottom: "sand",
      observedClock: clock,
      conditions: presentConditions({
        idealWaveMinM: null,
        idealWaveMaxM: null,
        bestSwellDeg: null,
        bestWindDeg: null,
        hazardWaveM: null,
        hazardWindKmh: null
      }, { ...FRESH, waveHeightM: 0.62, wavePeriodS: 7.3, windSpeedKmh: 8.1, windDirDeg: 315 }, NOW)
    });
    expect(line).toBe(
      "Surf · Praia do CDS · Waves 0.6 m · Period 7.3 s · Wind NW 8.1 km/h · sand · Unavailable · 12:00"
    );
    expect(line).not.toMatch(/UNAVAILABLE|\d{4}-\d{2}-\d{2}T/);
    const down = formatSpotLine({
      sportKey: "SURF",
      name: "Praia do CDS",
      bottom: "sand",
      conditions: stale
    });
    expect(down).toContain("Unavailable");
    expect(down).not.toContain("UNAVAILABLE");
    expect(down).not.toContain("Waves");
    expect(down).not.toMatch(/\d{4}-\d{2}-\d{2}T/);
  });

  it("shows marine fields only for water sports, and stays UNAVAILABLE without ideals", () => {
    const marine = presentConditions(EMPTY, { ...FRESH, waveHeightM: 0.4, wavePeriodS: 7, windSpeedKmh: 9.5, windDirDeg: 315 }, NOW, "marine");
    const line = formatSpotLine({
      sportKey: "SURF",
      sportName: "Surf",
      name: "Praia do CDS",
      bottom: "sand",
      conditions: marine
    });
    expect(conditionCategory("SURF")).toBe("marine");
    expect(conditionCategory("KITESURF")).toBe("marine");
    expect(conditionCategory("WINDSURF")).toBe("marine");
    expect(conditionCategory("SAIL")).toBe("marine");
    expect(conditionCategory("ROWING")).toBe("marine");
    expect(conditionCategory("SWIM_OPEN")).toBe("marine");
    expect(conditionCategory("PADDLE")).toBe("marine");
    expect(line).toContain("Waves 0.4 m");
    expect(line).toContain("Period 7 s");
    expect(line).toContain("Wind NW 9.5 km/h");
    expect(line).toContain("Unavailable");
    expect(line).not.toContain("UNAVAILABLE");
    expect(line).not.toContain("SURF");
    expect(line).not.toContain("Temperature");
    expect(marine.label).toBe("UNAVAILABLE");
  });

  it("shows temperature, precipitation, and wind for outdoor land sports, never waves", () => {
    expect(conditionCategory("BASKETBALL")).toBe("outdoor");
    expect(conditionCategory("RUNNING")).toBe("outdoor");
    expect(conditionCategory("CLIMBING")).toBe("outdoor");
    const outdoor = presentConditions(
      EMPTY,
      { ...FRESH, temperatureC: 18, precipitationMm: 0, windSpeedKmh: 9.5, windDirDeg: 315, waveHeightM: 0.4, wavePeriodS: 7 },
      NOW,
      "outdoor"
    );
    const line = formatSpotLine({
      sportKey: "BASKETBALL",
      sportName: "Basketball",
      name: "Associação de Basquetebol de Lisboa",
      conditions: outdoor
    });
    expect(line).toContain("Temperature 18 °C");
    expect(line).toContain("Precipitation 0 mm");
    expect(line).toContain("Wind NW 9.5 km/h");
    expect(line).toContain("Unavailable");
    expect(line).not.toContain("BASKETBALL");
    expect(line).not.toContain("UNAVAILABLE");
    expect(line).not.toContain("Waves");
    expect(line).not.toContain("Period");
    expect(outdoor.waveHeightM).toBeNull();
    expect(outdoor.label).toBe("UNAVAILABLE");
  });

  it("shows Indoor for a sourced indoor gym or pool and no marine or weather numbers", () => {
    const gym = { osm_leisure: "fitness_centre", osm_indoor: "yes" };
    const pool = { osm_leisure: "swimming_pool", osm_location: "indoor" };
    const coveredPool = { osm_leisure: "swimming_pool", osm_covered: "yes" };
    expect(conditionCategory("BOXING", gym)).toBe("indoor");
    expect(conditionCategory("SWIM_POOL", pool)).toBe("indoor");
    expect(conditionCategory("SWIM_POOL", coveredPool)).toBe("indoor");
    expect(conditionCategory("SWIM_POOL")).toBe("outdoor");
    expect(conditionCategory("SURF", gym)).toBe("marine");
    const indoor = presentConditions(EMPTY, { ...FRESH, temperatureC: 22, waveHeightM: 1 }, NOW, "indoor");
    const line = formatSpotLine({ sportKey: "BOXING", sportName: "Boxing", name: "Gym", conditions: indoor });
    expect(line).toContain("Indoor");
    expect(line).toContain("Unavailable");
    expect(line).not.toContain("UNAVAILABLE");
    expect(line).not.toContain("Waves");
    expect(line).not.toContain("Period");
    expect(line).not.toContain("Temperature");
    expect(line).not.toContain("Wind");
    expect(indoor.waveHeightM).toBeNull();
    expect(indoor.temperatureC).toBeNull();
    expect(indoor.label).toBe("UNAVAILABLE");
  });

  it("localizes the sport name, surface, quality word, and clock", () => {
    const quality = {
      GOOD: ptSpot.qualityGood,
      FAIR: ptSpot.qualityFair,
      POOR: ptSpot.qualityPoor,
      DANGEROUS: ptSpot.qualityDangerous,
      UNAVAILABLE: ptSpot.qualityUnavailable
    } satisfies Record<QualityLabel, string>;
    const marine = presentConditions(EMPTY, { ...FRESH, waveHeightM: 0.62, wavePeriodS: 7.3, windSpeedKmh: 9.1, windDirDeg: 315 }, NOW, "marine");
    const line = formatSpotLine({
      sportKey: "SURF",
      sportName: ptSpotSport.SURF,
      name: "Praia do CDS",
      bottom: "sand",
      observedClock: formatObservedClock("2026-10-07T11:30:00Z", "pt-PT", "Europe/Lisbon"),
      conditions: marine,
      labels: {
        waves: ptSpot.waves,
        period: ptSpot.period,
        wind: ptSpot.wind,
        temperature: ptSpot.temperature,
        precipitation: ptSpot.precipitation,
        indoor: ptSpot.indoor,
        quality,
        surfaces: ptSpotSurface
      }
    });
    expect(line).toBe(
      "Surf · Praia do CDS · Ondas 0.6 m · Período 7.3 s · Vento NW 9.1 km/h · areia · Indisponível · 12:30"
    );
    expect(line).not.toMatch(/\bSURF\b|\bUNAVAILABLE\b|\bsand\b|\d{4}-\d{2}-\d{2}T/);
    const land = presentConditions(
      EMPTY,
      { ...FRESH, temperatureC: 22.6, precipitationMm: 0, windSpeedKmh: 10.5, windDirDeg: 315, waveHeightM: 0.4 },
      NOW,
      "outdoor"
    );
    const landLine = formatSpotLine({
      sportKey: "BASKETBALL",
      sportName: ptSpotSport.BASKETBALL,
      name: "Associação de Basquetebol de Lisboa",
      observedClock: "12:30",
      conditions: land,
      labels: {
        waves: ptSpot.waves,
        period: ptSpot.period,
        wind: ptSpot.wind,
        temperature: ptSpot.temperature,
        precipitation: ptSpot.precipitation,
        indoor: ptSpot.indoor,
        quality,
        surfaces: ptSpotSurface
      }
    });
    expect(landLine.startsWith("Basquetebol ·")).toBe(true);
    expect(landLine).toContain("Indisponível");
    expect(landLine).not.toMatch(/Ondas|BASKETBALL|UNAVAILABLE/);
  });
});

describe("Portugal seed manifest", () => {
  const manifestPath = path.resolve(__dirname, "../../../../supabase/migrations/042_portugal_spots.manifest.json");
  const sqlPath = path.resolve(__dirname, "../../../../supabase/migrations/042_portugal_training_spots.sql");

  it("stores provenance on every spot and only uses known sport keys", () => {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      spot_count: number;
      spots: Array<{
        name: string;
        sport_key: string;
        source_url: string;
        source_licence: string;
        retrieved_at: string;
        verification_status: string;
        break_type: string | null;
        approx_lat: number;
        approx_lng: number;
      }>;
    };
    expect(manifest.spot_count).toBe(manifest.spots.length);
    expect(manifest.spots.length).toBeGreaterThan(0);
    const allowed = new Set(SPOT_SPORT_OPTIONS.map((sport) => sport.id));
    for (const spot of manifest.spots) {
      expect(spot.name.trim().length).toBeGreaterThan(0);
      expect(spot.source_url.startsWith("https://")).toBe(true);
      expect(spot.source_licence.length).toBeGreaterThan(0);
      expect(spot.retrieved_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(spot.verification_status).toBe("SOURCE_RETRIEVED");
      expect(allowed.has(spot.sport_key)).toBe(true);
      expect(spot.sport_key).not.toBe("BODYBOARD");
      expect(spot.break_type).toBeNull();
      expect(spot.approx_lat).toBeGreaterThan(36);
      expect(spot.approx_lat).toBeLessThan(43);
      expect(spot.approx_lng).toBeLessThan(-6);
      expect(spot.approx_lng).toBeGreaterThan(-10);
    }
    const sql = readFileSync(sqlPath, "utf8");
    expect(sql).toContain("PENDING_REVIEW");
    expect(sql).toContain("moderation_state IN ('COMMUNITY_VERIFIED', 'VERIFIED')");
    expect(sql).not.toContain("PENDING_REVIEW', 'COMMUNITY_VERIFIED'");
    expect(sql).toContain("fitconnect-osm-seed");
  });
});
