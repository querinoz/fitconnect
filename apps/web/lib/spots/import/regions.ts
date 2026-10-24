import type { Bbox } from "./osm-normalize";

export type ImportRegion = { key: string; label: string; country: string; bbox: Bbox };

/**
 * Bounded regions for batch imports. Bboxes are kept small enough for a bounded Overpass
 * query per tile; the importer splits each region into tiles of at most `tileDeg` degrees.
 * Add regions here to grow coverage. A region listed here is not "imported" until a run
 * report in docs/map/SPOT_DATA_IMPORT_MANIFEST.json says so.
 */
export const IMPORT_REGIONS: readonly ImportRegion[] = [
  { key: "pt-lisboa", label: "Portugal · Lisboa e Setúbal", country: "PT", bbox: { south: 38.4, west: -9.55, north: 39.05, east: -8.7 } },
  { key: "pt-porto", label: "Portugal · Porto e Braga", country: "PT", bbox: { south: 40.95, west: -8.8, north: 41.65, east: -8.2 } },
  { key: "pt-algarve", label: "Portugal · Algarve", country: "PT", bbox: { south: 36.95, west: -9.0, north: 37.45, east: -7.4 } },
  { key: "pt-centro", label: "Portugal · Centro", country: "PT", bbox: { south: 39.05, west: -9.45, north: 40.95, east: -6.9 } },
  { key: "pt-norte-interior", label: "Portugal · Norte interior", country: "PT", bbox: { south: 40.95, west: -8.2, north: 42.15, east: -6.2 } },
  { key: "pt-minho-litoral", label: "Portugal · Minho litoral", country: "PT", bbox: { south: 41.65, west: -8.9, north: 42.15, east: -8.2 } },
  { key: "pt-alentejo", label: "Portugal · Alentejo", country: "PT", bbox: { south: 37.45, west: -8.95, north: 39.05, east: -6.95 } },
  { key: "pt-madeira", label: "Portugal · Madeira", country: "PT", bbox: { south: 32.6, west: -17.3, north: 33.15, east: -16.25 } },
  { key: "pt-acores", label: "Portugal · Açores", country: "PT", bbox: { south: 36.9, west: -31.3, north: 39.75, east: -24.75 } }
];

export function findRegion(key: string): ImportRegion | undefined {
  return IMPORT_REGIONS.find((r) => r.key === key);
}

export function tileBbox(b: Bbox, tileDeg: number): Bbox[] {
  const out: Bbox[] = [];
  const step = Math.max(0.05, tileDeg);
  for (let s = b.south; s < b.north - 1e-9; s += step) {
    for (let w = b.west; w < b.east - 1e-9; w += step) {
      out.push({
        south: round(s),
        west: round(w),
        north: round(Math.min(s + step, b.north)),
        east: round(Math.min(w + step, b.east))
      });
    }
  }
  return out;
}

export function tileKey(b: Bbox): string {
  return `${b.south},${b.west},${b.north},${b.east}`;
}

function round(n: number) {
  return Math.round(n * 1e4) / 1e4;
}
