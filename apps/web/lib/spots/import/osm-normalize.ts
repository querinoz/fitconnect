import {
  difficultyFromTags,
  resolveSportsFromTags,
  spotTypeFromTags,
  type SpotTypeId
} from "./osm-sport-mapping";

export const OSM_PROVIDER = "openstreetmap";
export const OSM_LICENCE = "ODbL-1.0";
export const OSM_ATTRIBUTION = "© OpenStreetMap contributors (ODbL)";

export type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export type NormalizedSpot = {
  provider: typeof OSM_PROVIDER;
  externalId: string;
  slug: string;
  name: string;
  sports: string[];
  primarySport: string;
  spotType: SpotTypeId;
  lat: number;
  lng: number;
  indoor: boolean | null;
  surface: string | null;
  accessStatus: "PUBLIC" | "PRIVATE" | "PERMISSION_REQUIRED" | "RESTRICTED" | "UNKNOWN";
  fee: boolean | null;
  openingHours: string | null;
  wheelchair: string | null;
  address: string | null;
  city: string | null;
  website: string | null;
  difficultySystem: string | null;
  difficultyValue: string | null;
  description: string;
  sourceUrl: string;
  licence: string;
  /** Source tags kept for provenance (no contact phone/email). */
  sourceTags: Record<string, string>;
  /** Field names whose value is derived from a tag definition rather than copied. */
  inferred: string[];
  hash: string;
};

export type RejectReason =
  | "no_coordinates"
  | "invalid_coordinates"
  | "out_of_region"
  | "no_name"
  | "no_mapped_sport"
  | "private_unnamed"
  | "private_pool";

export type NormalizeResult =
  | { ok: true; spot: NormalizedSpot; unmapped: string[] }
  | { ok: false; reason: RejectReason; unmapped: string[] };

export type Bbox = { south: number; west: number; north: number; east: number };

const KEEP_TAGS = new Set([
  "sport", "leisure", "amenity", "landuse", "route", "type", "name", "name:pt", "name:en",
  "surface", "access", "fee", "opening_hours", "wheelchair", "indoor", "covered", "lit",
  "addr:street", "addr:housenumber", "addr:postcode", "addr:city", "website", "description",
  "sac_scale", "mtb:scale", "climbing:grade:french", "climbing:grade:uiaa", "piste:difficulty",
  "via_ferrata_scale", "operator", "wikidata"
]);

export function validLatLng(lat: unknown, lng: unknown): lat is number {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180 &&
    !(lat === 0 && lng === 0)
  );
}

export function inBbox(lat: number, lng: number, b: Bbox): boolean {
  return lat >= b.south && lat <= b.north && lng >= b.west && lng <= b.east;
}

function accessStatus(tags: Record<string, string>): NormalizedSpot["accessStatus"] {
  const a = tags.access;
  if (a === "yes" || a === "public" || a === "permissive") return "PUBLIC";
  if (a === "private" || a === "no") return "PRIVATE";
  if (a === "permit") return "PERMISSION_REQUIRED";
  if (a === "customers" || a === "members" || a === "destination") return "RESTRICTED";
  return "UNKNOWN";
}

function safeWebsite(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.toString().slice(0, 300);
  } catch {
    return null;
  }
}

/** Small stable hash (FNV-1a 32-bit, hex) over the source-managed fields. */
export function fnv1a(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

/**
 * OSM names sometimes carry multiple values ("A;B") or stray separators/whitespace
 * ("110% Studio;"). Keep the first non-empty value, collapse whitespace.
 */
export function normalizeOsmName(raw: string | undefined | null): string {
  if (!raw) return "";
  const first = raw.split(";").map((v) => v.replace(/\s+/g, " ").trim()).find((v) => v.length > 0);
  return first ?? "";
}

export function normalizeOsmElement(el: OsmElement, region: Bbox | null, opts: { includeUnnamed?: boolean } = {}): NormalizeResult {
  const tags = el.tags ?? {};
  const { sports, unmapped } = resolveSportsFromTags(tags);
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat == null || lng == null) return { ok: false, reason: "no_coordinates", unmapped };
  if (!validLatLng(lat, lng)) return { ok: false, reason: "invalid_coordinates", unmapped };
  if (region && !inBbox(lat, lng, region)) return { ok: false, reason: "out_of_region", unmapped };
  if (sports.length === 0) return { ok: false, reason: "no_mapped_sport", unmapped };

  const access = accessStatus(tags);
  const rawName = normalizeOsmName(tags.name ?? tags["name:pt"] ?? tags["name:en"]);
  if (tags.leisure === "swimming_pool" && (access === "PRIVATE" || !rawName)) {
    return { ok: false, reason: "private_pool", unmapped };
  }
  if (!rawName && access === "PRIVATE") return { ok: false, reason: "private_unnamed", unmapped };
  if (!rawName && !opts.includeUnnamed) return { ok: false, reason: "no_name", unmapped };

  const inferred: string[] = [];
  let indoor: boolean | null = null;
  if (tags.indoor === "yes") indoor = true;
  else if (tags.indoor === "no") indoor = false;
  else if (tags.leisure === "sports_hall") {
    indoor = true;
    inferred.push("indoor");
  } else if (tags.leisure === "fitness_station") {
    indoor = false;
    inferred.push("indoor");
  }

  const city = tags["addr:city"]?.trim() || null;
  const street = tags["addr:street"]?.trim();
  const address = street
    ? [street, tags["addr:housenumber"], tags["addr:postcode"], city].filter(Boolean).join(", ").slice(0, 200)
    : null;
  const difficulty = difficultyFromTags(sports, tags);
  const sourceTags: Record<string, string> = {};
  for (const [k, v] of Object.entries(tags)) if (KEEP_TAGS.has(k)) sourceTags[k] = String(v).slice(0, 255);

  const name = (rawName || `${sports[0]} (${el.type}/${el.id})`).slice(0, 160);
  if (!rawName) inferred.push("name");
  const externalId = `${el.type}/${el.id}`;
  const spot: Omit<NormalizedSpot, "hash"> = {
    provider: OSM_PROVIDER,
    externalId,
    slug: `osm-${el.type}-${el.id}`,
    name,
    sports,
    primarySport: sports[0],
    spotType: spotTypeFromTags(tags),
    lat: Math.round(lat * 1e7) / 1e7,
    lng: Math.round(lng * 1e7) / 1e7,
    indoor,
    surface: tags.surface?.slice(0, 60) ?? null,
    accessStatus: access,
    fee: tags.fee === "yes" ? true : tags.fee === "no" ? false : null,
    openingHours: tags.opening_hours?.slice(0, 255) ?? null,
    wheelchair: tags.wheelchair?.slice(0, 20) ?? null,
    address,
    city,
    website: safeWebsite(tags.website),
    difficultySystem: difficulty?.system ?? null,
    difficultyValue: difficulty?.value ?? null,
    description: (tags.description ?? "").slice(0, 500),
    sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
    licence: OSM_LICENCE,
    sourceTags,
    inferred
  };
  const hash = fnv1a(JSON.stringify([spot.name, spot.sports, spot.lat, spot.lng, spot.sourceTags]));
  return { ok: true, spot: { ...spot, hash }, unmapped };
}

export function haversineM(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(bLat - aLat);
  const dLng = r(bLng - aLng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(s));
}

function normName(n: string): string {
  return n
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export type DedupeResult = {
  spots: NormalizedSpot[];
  duplicateExternalIds: number;
  proximityDuplicates: Array<{ kept: string; dropped: string; distanceM: number; name: string }>;
};

/**
 * Exact dedupe by external id, then a conservative proximity rule: same normalised name,
 * same primary sport and under 30 m apart. The dropped id is reported for review and its
 * sports are merged into the kept spot. Anything less certain is kept as separate spots.
 */
export function dedupeSpots(input: NormalizedSpot[], radiusM = 30): DedupeResult {
  const byId = new Map<string, NormalizedSpot>();
  let duplicateExternalIds = 0;
  for (const s of input) {
    if (byId.has(s.externalId)) {
      duplicateExternalIds++;
      continue;
    }
    byId.set(s.externalId, s);
  }
  const kept: NormalizedSpot[] = [];
  const proximityDuplicates: DedupeResult["proximityDuplicates"] = [];
  const buckets = new Map<string, NormalizedSpot[]>();
  // Prefer nodes/ways with richer tags first: ways/relations before nodes keeps the area outline id.
  const ordered = [...byId.values()].sort((a, b) => a.externalId.localeCompare(b.externalId));
  for (const s of ordered) {
    const key = `${normName(s.name)}|${s.primarySport}`;
    const list = buckets.get(key) ?? [];
    const near = list.find((k) => haversineM(k.lat, k.lng, s.lat, s.lng) < radiusM);
    if (near && normName(s.name).length > 0) {
      proximityDuplicates.push({
        kept: near.externalId,
        dropped: s.externalId,
        distanceM: Math.round(haversineM(near.lat, near.lng, s.lat, s.lng)),
        name: s.name
      });
      for (const sp of s.sports) if (!near.sports.includes(sp)) near.sports.push(sp);
      continue;
    }
    list.push(s);
    buckets.set(key, list);
    kept.push(s);
  }
  return { spots: kept, duplicateExternalIds, proximityDuplicates };
}
