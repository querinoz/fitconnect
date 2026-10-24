import { describe, expect, it } from "vitest";
import { SPOT_SPORT_OPTIONS } from "@/lib/spots/spot-sports";
import { SPORT_SOURCE_MAPPINGS, resolveSportsFromTags, spotTypeFromTags, difficultyFromTags } from "@/lib/spots/import/osm-sport-mapping";
import { dedupeSpots, normalizeOsmElement, normalizeOsmName, type NormalizedSpot, type OsmElement } from "@/lib/spots/import/osm-normalize";
import { runRegionImport } from "@/lib/spots/import/importer";
import { findRegion } from "@/lib/spots/import/regions";

const LISBOA = findRegion("pt-lisboa")!;

describe("sport source mapping", () => {
  it("covers every selectable spot sport", () => {
    for (const s of SPOT_SPORT_OPTIONS) expect(SPORT_SOURCE_MAPPINGS[s.id], s.id).toBeDefined();
  });
  it("resolves multi-sport tags and reports unknown tokens", () => {
    const r = resolveSportsFromTags({ leisure: "pitch", sport: "soccer;basketball;equestrian" });
    expect(r.sports).toEqual(expect.arrayContaining(["FOOTBALL", "BASKETBALL"]));
    expect(r.unmapped).toContain("equestrian");
  });
  it("maps mtb routes and climbing difficulty", () => {
    expect(resolveSportsFromTags({ type: "route", route: "mtb" }).sports).toContain("MOUNTAIN_BIKING");
    expect(spotTypeFromTags({ leisure: "swimming_pool" })).toBe("SWIMMING_POOL");
    expect(difficultyFromTags(["CLIMBING"], { sport: "climbing", "climbing:grade:french": "6a" })).toBeTruthy();
  });
});

describe("normalize + dedupe", () => {
  it("cleans OSM names: stray separators, whitespace, multi-value", () => {
    expect(normalizeOsmName("110% Studio;")).toBe("110% Studio");
    expect(normalizeOsmName("  Campo   Municipal  ")).toBe("Campo Municipal");
    expect(normalizeOsmName("Piscina A;Piscina B")).toBe("Piscina A");
    expect(normalizeOsmName(" ; ;Ginásio X")).toBe("Ginásio X");
    expect(normalizeOsmName(";;")).toBe("");
    expect(normalizeOsmName(undefined)).toBe("");
    const r = normalizeOsmElement({ type: "node", id: 9, lat: 38.7, lon: -9.1, tags: { name: ";", leisure: "pitch", sport: "soccer" } }, LISBOA.bbox);
    expect(r.ok ? null : r.reason).toBe("no_name");
  });
  it("rejects invalid coordinates and unnamed features", () => {
    expect(normalizeOsmElement({ type: "node", id: 1, lat: 999, lon: 0, tags: { name: "X", leisure: "pitch", sport: "soccer" } }, null).ok).toBe(false);
    const r = normalizeOsmElement({ type: "node", id: 2, lat: 38.7, lon: -9.1, tags: { leisure: "pitch", sport: "soccer" } }, LISBOA.bbox);
    expect(r.ok ? null : r.reason).toBe("no_name");
  });
  it("rejects features outside the region", () => {
    const r = normalizeOsmElement({ type: "node", id: 3, lat: 41.1, lon: -8.6, tags: { name: "Campo", leisure: "pitch", sport: "soccer" } }, LISBOA.bbox);
    expect(r.ok ? null : r.reason).toBe("out_of_region");
  });
  it("keeps provenance and never stores contact data", () => {
    const r = normalizeOsmElement(
      { type: "way", id: 42, center: { lat: 38.71, lon: -9.14 }, tags: { name: "Pavilhão Teste", leisure: "sports_hall", sport: "basketball", phone: "+351 000", email: "a@b.c" } },
      LISBOA.bbox
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.spot.externalId).toBe("way/42");
    expect(r.spot.sourceUrl).toContain("openstreetmap.org/way/42");
    expect(r.spot.sourceTags.phone).toBeUndefined();
    expect(r.spot.sourceTags.email).toBeUndefined();
  });
  it("merges near-identical spots but keeps distinct ones", () => {
    const mk = (id: number, lat: number, name: string) =>
      (normalizeOsmElement({ type: "node", id, lat, lon: -9.14, tags: { name, leisure: "pitch", sport: "soccer" } }, LISBOA.bbox) as { spot: NormalizedSpot }).spot;
    const d = dedupeSpots([mk(1, 38.71, "Campo A"), mk(2, 38.71005, "Campo A"), mk(3, 38.72, "Campo A"), mk(1, 38.71, "Campo A")]);
    expect(d.spots).toHaveLength(2);
    expect(d.duplicateExternalIds).toBe(1);
    expect(d.proximityDuplicates).toHaveLength(1);
  });
});

describe("importer", () => {
  const elements: OsmElement[] = [
    { type: "node", id: 10, lat: 38.7, lon: -9.1, tags: { name: "Campo Um", leisure: "pitch", sport: "soccer" } },
    { type: "node", id: 11, lat: 38.8, lon: -9.2, tags: { leisure: "pitch", sport: "soccer" } }
  ];
  it("dry-run from an offline extract writes nothing and classifies", async () => {
    const fetch = async () => {
      throw new Error("network must not be used");
    };
    const { report } = await runRegionImport({
      region: LISBOA, mode: "DRY_RUN", fetch, db: null, sleep: async () => undefined,
      elementsSource: { elements, sourceTimestamp: "2026-10-23T20:20:51Z", label: "fixture" }
    });
    expect(report.accepted).toBe(1);
    expect(report.skippedByReason.no_name).toBe(1);
    expect(report.inserted).toBeNull();
  });
  it("retries a rate-limited Overpass tile and checkpoints it", async () => {
    let calls = 0;
    const fetch = async () => {
      calls += 1;
      if (calls === 1) return { ok: false, status: 429, headers: { get: () => "0" }, text: async () => "", json: async () => ({}) };
      return { ok: true, status: 200, headers: { get: () => null }, text: async () => JSON.stringify({ osm3s: { timestamp_osm_base: "2026-10-23T00:00:00Z" }, elements }), json: async () => ({ osm3s: { timestamp_osm_base: "2026-10-23T00:00:00Z" }, elements }) };
    };
    const saved: unknown[] = [];
    const store = { load: async () => null, save: async (cp: unknown) => void saved.push(cp) };
    const { report } = await runRegionImport({
      region: LISBOA, mode: "DRY_RUN", fetch: fetch as never, db: null, checkpoints: store, maxTiles: 1, pauseMs: 0, sleep: async () => undefined
    });
    expect(calls).toBeGreaterThanOrEqual(2);
    expect(report.tiles.fetched).toBe(1);
    expect(saved.length).toBeGreaterThan(0);
  });
});
