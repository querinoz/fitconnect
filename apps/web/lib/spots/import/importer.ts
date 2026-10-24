import {
  dedupeSpots,
  normalizeOsmElement,
  OSM_LICENCE,
  OSM_PROVIDER,
  type NormalizedSpot,
  type OsmElement,
  type RejectReason
} from "./osm-normalize";
import type { ImportRegion } from "./regions";
import { tileBbox, tileKey } from "./regions";
import { buildOverpassQuery, fetchOverpass, type FetchLike } from "./overpass";
import { classify, closeBatch, loadExisting, markMissing, openBatch, upsertSpots, type SqlRunner } from "./spot-writer";

export type TileCheckpoint = { status: "DONE" | "FAILED"; fetched: number; sourceTimestamp: string | null; at: string; error?: string };
export type RegionCheckpoint = { regionKey: string; tiles: Record<string, TileCheckpoint> };

export type CheckpointStore = {
  load(regionKey: string): Promise<RegionCheckpoint | null>;
  save(cp: RegionCheckpoint): Promise<void>;
};

export type ImportMode = "DRY_RUN" | "APPLY";

export type RegionReport = {
  source: typeof OSM_PROVIDER;
  sourceAccess: string;
  licence: string;
  region: string;
  regionLabel: string;
  country: string;
  mode: ImportMode;
  startedAt: string;
  finishedAt: string;
  status: "COMPLETED" | "PARTIAL" | "FAILED";
  tiles: { total: number; fetched: number; resumedSkipped: number; failed: number };
  sourceTimestamp: string | null;
  fetched: number;
  accepted: number;
  skipped: number;
  skippedByReason: Partial<Record<RejectReason, number>>;
  duplicates: number;
  proximityDuplicates: Array<{ kept: string; dropped: string; distanceM: number; name: string }>;
  inserted: number | null;
  updated: number | null;
  unchanged: number | null;
  wouldInsert: number | null;
  wouldUpdate: number | null;
  markedMissing: number | null;
  countsBySport: Record<string, number>;
  unmappedSportTokens: Record<string, number>;
  errors: Array<{ tile: string; message: string }>;
  batchId: string | null;
};

export type RunOptions = {
  region: ImportRegion;
  mode: ImportMode;
  fetch: FetchLike;
  db?: SqlRunner | null;
  checkpoints?: CheckpointStore | null;
  tileDeg?: number;
  pauseMs?: number;
  overpassUrl?: string;
  force?: boolean;
  includeUnnamed?: boolean;
  maxTiles?: number;
  sleep?: (ms: number) => Promise<void>;
  /** Raw elements cache per tile (lets a dry-run be replayed into an apply without refetching). */
  onTileElements?: (tile: string, elements: OsmElement[]) => Promise<void> | void;
  loadTileElements?: (tile: string) => Promise<OsmElement[] | null>;
  log?: (msg: string) => void;
  /**
   * Offline source (Geofabrik extract converted by scripts/spots/extract_geofabrik.py).
   * When set, tiles are filled from these elements and Overpass is not called.
   */
  elementsSource?: { elements: OsmElement[]; sourceTimestamp: string | null; label: string } | null;
};

export async function runRegionImport(o: RunOptions): Promise<{ report: RegionReport; spots: NormalizedSpot[] }> {
  const startedAt = new Date().toISOString();
  const log = o.log ?? (() => undefined);
  const sleep = o.sleep ?? ((ms: number) => new Promise((r) => setTimeout(r, ms)));
  const tiles = tileBbox(o.region.bbox, o.tileDeg ?? 0.5).slice(0, o.maxTiles ?? Infinity);
  const cp: RegionCheckpoint = (o.checkpoints && !o.force ? await o.checkpoints.load(o.region.key) : null) ?? {
    regionKey: o.region.key,
    tiles: {}
  };
  const all: NormalizedSpot[] = [];
  const skippedByReason: Partial<Record<RejectReason, number>> = {};
  const unmapped: Record<string, number> = {};
  const errors: RegionReport["errors"] = [];
  let fetched = 0;
  let resumedSkipped = 0;
  let fetchedTiles = 0;
  let sourceTimestamp: string | null = null;

  for (const [i, t] of tiles.entries()) {
    const key = tileKey(t);
    const prev = cp.tiles[key];
    let elements: OsmElement[] | null = null;
    if (o.elementsSource) {
      elements = o.elementsSource.elements.filter((el) => {
        const la = el.lat ?? el.center?.lat;
        const lo = el.lon ?? el.center?.lon;
        return la != null && lo != null && la >= t.south && la <= t.north && lo >= t.west && lo <= t.east;
      });
      sourceTimestamp = o.elementsSource.sourceTimestamp;
      cp.tiles[key] = { status: "DONE", fetched: elements.length, sourceTimestamp, at: new Date().toISOString() };
      fetchedTiles++;
    } else if (prev?.status === "DONE" && o.loadTileElements) {
      elements = await o.loadTileElements(key);
      if (elements) resumedSkipped++;
    }
    if (!elements) {
      try {
        if (fetchedTiles > 0) await sleep(o.pauseMs ?? 3000);
        const res = await fetchOverpass(buildOverpassQuery(t), { fetch: o.fetch, url: o.overpassUrl, sleep });
        elements = res.elements;
        fetchedTiles++;
        sourceTimestamp = res.sourceTimestamp ?? sourceTimestamp;
        cp.tiles[key] = { status: "DONE", fetched: elements.length, sourceTimestamp: res.sourceTimestamp, at: new Date().toISOString() };
        await o.onTileElements?.(key, elements);
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        cp.tiles[key] = { status: "FAILED", fetched: 0, sourceTimestamp: null, at: new Date().toISOString(), error: message };
        errors.push({ tile: key, message });
        await o.checkpoints?.save(cp);
        log(`tile ${i + 1}/${tiles.length} ${key} FAILED ${message}`);
        continue;
      }
      await o.checkpoints?.save(cp);
    } else {
      sourceTimestamp = prev?.sourceTimestamp ?? sourceTimestamp;
    }
    fetched += elements.length;
    for (const el of elements) {
      const r = normalizeOsmElement(el, t, { includeUnnamed: o.includeUnnamed });
      for (const tok of r.unmapped) unmapped[tok] = (unmapped[tok] ?? 0) + 1;
      if (r.ok) all.push(r.spot);
      else skippedByReason[r.reason] = (skippedByReason[r.reason] ?? 0) + 1;
    }
    log(`tile ${i + 1}/${tiles.length} ${key} elements=${elements.length}`);
  }

  const dd = dedupeSpots(all);
  const spots = dd.spots;
  const countsBySport: Record<string, number> = {};
  for (const s of spots) for (const sp of s.sports) countsBySport[sp] = (countsBySport[sp] ?? 0) + 1;

  const failedTiles = Object.values(cp.tiles).filter((x) => x.status === "FAILED").length;
  const status: RegionReport["status"] = errors.length === 0 ? "COMPLETED" : spots.length > 0 ? "PARTIAL" : "FAILED";

  let inserted: number | null = null;
  let updated: number | null = null;
  let unchanged: number | null = null;
  let wouldInsert: number | null = null;
  let wouldUpdate: number | null = null;
  let markedMissing: number | null = null;
  let batchId: string | null = null;

  if (o.db) {
    const existing = await loadExisting(o.db, spots.map((s) => s.externalId));
    const c = classify(spots, existing);
    if (o.mode === "DRY_RUN") {
      wouldInsert = c.wouldInsert;
      wouldUpdate = c.wouldUpdate;
      unchanged = c.unchanged;
    } else {
      const b = o.region.bbox;
      batchId = await openBatch(o.db, { provider: OSM_PROVIDER, regionKey: o.region.key, bbox: [b.south, b.west, b.north, b.east], mode: "APPLY", licence: OSM_LICENCE });
      await o.db("BEGIN");
      try {
        const w = await upsertSpots(o.db, spots, { batchId, country: o.region.country, retrievedAt: sourceTimestamp ?? startedAt });
        inserted = w.inserted;
        updated = w.updated;
        unchanged = w.unchanged;
        // Only a complete region run may flag missing rows.
        if (status === "COMPLETED" && failedTiles === 0) markedMissing = await markMissing(o.db, b, spots.map((s) => s.externalId));
        await o.db("COMMIT");
      } catch (e) {
        await o.db("ROLLBACK");
        errors.push({ tile: "db", message: e instanceof Error ? e.message.slice(0, 300) : String(e) });
      }
    }
  } else if (o.mode === "DRY_RUN") {
    wouldInsert = spots.length;
    wouldUpdate = null;
  }

  const finalStatus: RegionReport["status"] = errors.some((e) => e.tile === "db") ? "FAILED" : status;
  const report: RegionReport = {
    source: OSM_PROVIDER,
    sourceAccess: o.elementsSource ? o.elementsSource.label : `overpass:${o.overpassUrl ?? "https://overpass-api.de/api/interpreter"}`,
    licence: OSM_LICENCE,
    region: o.region.key,
    regionLabel: o.region.label,
    country: o.region.country,
    mode: o.mode,
    startedAt,
    finishedAt: new Date().toISOString(),
    status: finalStatus,
    tiles: { total: tiles.length, fetched: fetchedTiles, resumedSkipped, failed: failedTiles },
    sourceTimestamp,
    fetched,
    accepted: spots.length,
    skipped: Object.values(skippedByReason).reduce((a, b) => a + (b ?? 0), 0),
    skippedByReason,
    duplicates: dd.duplicateExternalIds + dd.proximityDuplicates.length,
    proximityDuplicates: dd.proximityDuplicates.slice(0, 50),
    inserted,
    updated,
    unchanged,
    wouldInsert,
    wouldUpdate,
    markedMissing,
    countsBySport,
    unmappedSportTokens: Object.fromEntries(Object.entries(unmapped).sort((a, b) => b[1] - a[1]).slice(0, 40)),
    errors,
    batchId
  };
  if (o.db && batchId) {
    await closeBatch(o.db, batchId, {
      status: finalStatus,
      sourceTimestamp,
      fetched,
      accepted: spots.length,
      inserted: inserted ?? 0,
      updated: updated ?? 0,
      unchanged: unchanged ?? 0,
      skipped: report.skipped,
      duplicates: report.duplicates,
      errors,
      checkpoint: cp
    });
  }
  return { report, spots };
}
