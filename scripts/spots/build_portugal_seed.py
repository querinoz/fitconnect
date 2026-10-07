#!/usr/bin/env python3
"""Build the Portugal training-spot seed from retrieved Overpass JSON.

Reads /tmp/osm-spots/*.json (already fetched). Does not call the network.
Emits:
  supabase/migrations/042_portugal_training_spots.sql
  supabase/migrations/042_portugal_spots.manifest.json

Other countries: point RAW_DIR at a new Overpass dump and set COUNTRY.
"""

from __future__ import annotations

import json
import math
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = Path("/tmp/osm-spots")
MIGRATION = ROOT / "supabase/migrations/042_portugal_training_spots.sql"
MANIFEST = ROOT / "supabase/migrations/042_portugal_spots.manifest.json"

COUNTRY = "PT"
PT_LAT = (36.8, 42.3)
PT_LNG = (-9.7, -6.0)

# OSM sport token → existing FitConnect sport key. None = handled elsewhere or unmapped.
OSM_SPORT = {
    "surfing": "SURF",
    "kitesurfing": "KITESURF",
    "windsurfing": "WINDSURF",
    "climbing": "CLIMBING",
    "skiing": "SKIING",
    "skateboard": "SKATEBOARD",
    "soccer": "FOOTBALL",
    "tennis": "TENNIS",
    "padel": "PADEL",
    "basketball": "BASKETBALL",
    "volleyball": "VOLLEYBALL",
    "beachvolleyball": "VOLLEYBALL",
    "yoga": "YOGA",
    "pilates": "PILATES",
    "crossfit": "CROSSFIT",
    "boxing": "BOXING",
    "karate": "MARTIAL_ARTS",
    "judo": "MARTIAL_ARTS",
    "taekwondo": "MARTIAL_ARTS",
    "martial_arts": "MARTIAL_ARTS",
    "mma": "MMA",
    "wrestling": "WRESTLING",
    "rowing": "ROWING",
    "sailing": "SAIL",
    "canoe": "PADDLE",
    "kayak": "PADDLE",
    "golf": "GOLF",
    "running": "RUNNING",
    "cycling": "CYCLING",
    "hiking": "HIKING",
    "mtb": "MOUNTAIN_BIKING",
    "mountain_biking": "MOUNTAIN_BIKING",
    "trail_running": "TRAIL_RUNNING",
    "bodyboarding": None,
}

# Wikipedia pages retrieved on 2026-10-07. Facts below are only what those pages state.
WIKI = {
    "way/221881653": {
        "retrieved_at": "2026-10-07T11:05:00Z",
        "url": "https://pt.wikipedia.org/wiki/Praia_do_CDS",
        "licence": "CC BY-SA 4.0",
        "region": "Costa de Caparica",
        "sports": ["SURF"],
        "description": "Sand beach used for surf and bodyboard (Wikipedia: areia=sim; prose names surf and bodyboard). Bodyboard has no sport key in the canonical registry, so no bodyboard row is stored.",
        "unmapped_mentions": ["bodyboard"],
    },
    "way/222678474": {
        "retrieved_at": "2026-10-07T11:05:00Z",
        "url": "https://pt.wikipedia.org/wiki/Praia_da_Sa%C3%BAde",
        "licence": "CC BY-SA 4.0",
        "region": "Costa de Caparica",
        "sports": ["SURF", "WINDSURF", "KITESURF"],
        "description": "Sand beach used for surf, windsurf, bodyboard, kitesurf, and sand yachting (Wikipedia). Bodyboard and sand yachting have no sport key in the canonical registry, so those rows are not stored.",
        "unmapped_mentions": ["bodyboard", "sand yachting"],
    },
}


def iso_from_mtime(path: Path) -> str:
    stamp = datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc)
    return stamp.strftime("%Y-%m-%dT%H:%M:%SZ")


def coord(el: dict) -> tuple[float, float] | None:
    lat = el.get("lat")
    lon = el.get("lon")
    if lat is None or lon is None:
        center = el.get("center") or {}
        lat = center.get("lat")
        lon = center.get("lon")
    if lat is None or lon is None:
        return None
    lat = float(lat)
    lon = float(lon)
    if not (PT_LAT[0] <= lat <= PT_LAT[1] and PT_LNG[0] <= lon <= PT_LNG[1]):
        return None
    return lat, lon


def sql_str(value: str | None) -> str:
    if value is None:
        return "NULL"
    return "'" + value.replace("'", "''") + "'"


def sql_num(value: float | None) -> str:
    if value is None:
        return "NULL"
    return repr(float(value))


def load_elements() -> tuple[list[dict], list[dict]]:
    loaded = []
    failures = []
    if not RAW_DIR.exists():
        return loaded, [{"file": str(RAW_DIR), "error": "missing"}]
    for path in sorted(RAW_DIR.glob("*.json")):
        try:
            data = json.loads(path.read_text())
        except json.JSONDecodeError:
            failures.append({"file": path.name, "error": "not json"})
            continue
        if data.get("remark"):
            failures.append({"file": path.name, "error": data["remark"]})
            continue
        elements = data.get("elements")
        if not isinstance(elements, list):
            failures.append({"file": path.name, "error": "no elements"})
            continue
        retrieved = iso_from_mtime(path)
        for el in elements:
            el["_file"] = path.name
            el["_retrieved_at"] = retrieved
            loaded.append(el)
    return loaded, failures


def tokens(raw: str | None) -> list[str]:
    if not raw:
        return []
    return [part.strip() for part in raw.replace(",", ";").split(";") if part.strip()]


def osm_url(el: dict) -> str:
    return f"https://www.openstreetmap.org/{el['type']}/{el['id']}"


def base_row(el: dict, sport: str, lat: float, lng: float) -> dict:
    tags = el.get("tags") or {}
    surface = tags.get("surface")
    description = tags.get("description") or ""
    if "@" in description:
        description = ""
    region = tags.get("addr:city") or tags.get("addr:suburb")
    access_raw = tags.get("access")
    access_status = "UNKNOWN"
    if access_raw == "yes":
        access_status = "PUBLIC"
    elif access_raw == "private":
        access_status = "PRIVATE"
    elif access_raw in {"no", "customers", "permissive"}:
        access_status = "RESTRICTED"
    facilities = {}
    if tags.get("leisure"):
        facilities["osm_leisure"] = tags["leisure"]
    if tags.get("sport"):
        facilities["osm_sport"] = tags["sport"]
    if tags.get("climbing"):
        facilities["osm_climbing"] = tags["climbing"]
    if tags.get("indoor"):
        facilities["osm_indoor"] = tags["indoor"]
    if tags.get("location"):
        facilities["osm_location"] = tags["location"]
    if tags.get("covered"):
        facilities["osm_covered"] = tags["covered"]
    if tags.get("route"):
        facilities["osm_route"] = tags["route"]
    return {
        "slug": f"osm-{el['type']}-{el['id']}-{sport.lower()}",
        "name": tags.get("name").strip(),
        "sport_key": sport,
        "description": description.strip(),
        "approx_lat": lat,
        "approx_lng": lng,
        "region": region,
        "country": COUNTRY,
        "surface": surface,
        "bottom": surface,
        "break_type": None,
        "best_swell": None,
        "best_wind": None,
        "hazards": None,
        "access_status": access_status,
        "facilities": facilities,
        "source_url": osm_url(el),
        "source_licence": "ODbL-1.0",
        "retrieved_at": el["_retrieved_at"],
        "verification_status": "SOURCE_RETRIEVED",
        "sources": [
            {
                "url": osm_url(el),
                "licence": "ODbL-1.0",
                "retrieved_at": el["_retrieved_at"],
                "role": "geometry",
            }
        ],
        "member_ids": [f"{el['type']}/{el['id']}"],
    }


def map_swimming(tags: dict) -> str | None:
    leisure = tags.get("leisure")
    if leisure == "swimming_area":
        return "SWIM_OPEN"
    if leisure == "swimming_pool":
        return "SWIM_POOL"
    if "swimming" in tokens(tags.get("sport")):
        return "SWIMMING"
    return None


def sports_for(el: dict) -> list[str]:
    tags = el.get("tags") or {}
    if tags.get("shop"):
        return []
    leisure = tags.get("leisure")
    found: list[str] = []
    if leisure == "fitness_station":
        found.append("STRENGTH")
    for token in tokens(tags.get("sport")):
        if token == "swimming":
            mapped = map_swimming(tags)
        elif token == "fitness" and leisure == "fitness_station":
            mapped = "STRENGTH"
        elif token == "fitness":
            mapped = "GENERAL_FITNESS"
        elif token == "bodyboarding":
            mapped = None
        else:
            mapped = OSM_SPORT.get(token)
        if mapped and mapped not in found:
            found.append(mapped)
    if tags.get("climbing") in {"crag", "boulder", "toprope"} and "CLIMBING" not in found:
        found.append("CLIMBING")
    if leisure == "swimming_area" and "SWIM_OPEN" not in found:
        found.append("SWIM_OPEN")
    if leisure == "swimming_pool" and "SWIM_POOL" not in found and "SWIMMING" not in found:
        found.append("SWIM_POOL")
    if leisure == "fitness_centre" and not found:
        found.append("GENERAL_FITNESS")
    if tags.get("piste:type") and "SKIING" not in found and tags.get("sport") == "skiing":
        found.append("SKIING")
    route = tags.get("route")
    if route == "hiking" and "HIKING" not in found:
        found.append("HIKING")
    if route == "mtb" and "MOUNTAIN_BIKING" not in found:
        found.append("MOUNTAIN_BIKING")
    if route == "running" and "trail_running" in tokens(tags.get("sport")) and "TRAIL_RUNNING" not in found:
        found.append("TRAIL_RUNNING")
    elif route == "running" and "RUNNING" not in found and "TRAIL_RUNNING" not in found:
        found.append("RUNNING")
    return found


def group_fitness(elements: list[dict]) -> tuple[list[dict], list[dict]]:
    """One outdoor-gym spot per shared circuit description. Coordinate is a real member node."""
    groups: dict[str, list[dict]] = defaultdict(list)
    rest = []
    for el in elements:
        tags = el.get("tags") or {}
        if tags.get("leisure") != "fitness_station":
            rest.append(el)
            continue
        key = (tags.get("description") or "").strip()
        if not key or "@" in key:
            rest.append(el)
            continue
        groups[key].append(el)
    synthetic = []
    for desc, members in groups.items():
        coords = []
        for el in members:
            c = coord(el)
            if c:
                coords.append((el, c))
        if not coords:
            continue
        mean_lat = sum(c[0] for _, c in coords) / len(coords)
        mean_lng = sum(c[1] for _, c in coords) / len(coords)
        anchor, (lat, lng) = min(
            coords,
            key=lambda item: (item[1][0] - mean_lat) ** 2 + (item[1][1] - mean_lng) ** 2,
        )
        row_el = dict(anchor)
        tags = dict(anchor.get("tags") or {})
        tags["name"] = desc
        tags["description"] = desc
        row_el["tags"] = tags
        row_el["_circuit_members"] = [f"{el['type']}/{el['id']}" for el, _ in coords]
        synthetic.append(row_el)
    return rest, synthetic


def build() -> None:
    elements, failures = load_elements()
    plain, circuits = group_fitness(elements)
    spots: dict[str, dict] = {}
    skipped_shop = 0
    unmapped_tokens: dict[str, int] = defaultdict(int)
    seen_ids: set[str] = set()

    for el in plain + circuits:
        identity = f"{el['type']}/{el['id']}"
        tags = el.get("tags") or {}
        if not tags.get("name"):
            continue
        if tags.get("shop"):
            skipped_shop += 1
            continue
        # Circuit anchors are emitted once; member nodes are not also emitted.
        if identity in seen_ids and not el.get("_circuit_members"):
            continue
        c = coord(el)
        if not c:
            continue
        mapped = sports_for(el)
        for token in tokens(tags.get("sport")):
            if token not in OSM_SPORT and token not in {"fitness", "swimming"}:
                unmapped_tokens[token] += 1
            elif token == "bodyboarding":
                unmapped_tokens["bodyboarding"] += 1
        if not mapped:
            continue
        lat, lng = c
        for sport in mapped:
            row = base_row(el, sport, lat, lng)
            if el.get("_circuit_members"):
                row["slug"] = f"osm-circuit-{anchor_slug(el)}-{sport.lower()}"
                row["member_ids"] = el["_circuit_members"]
                row["sources"] = [
                    {
                        "url": f"https://www.openstreetmap.org/{member.replace('/', '/')}",
                        "licence": "ODbL-1.0",
                        "retrieved_at": el["_retrieved_at"],
                        "role": "member",
                    }
                    for member in el["_circuit_members"]
                ]
                # Fix url: member is "node/123"
                row["sources"] = [
                    {
                        "url": f"https://www.openstreetmap.org/{member}",
                        "licence": "ODbL-1.0",
                        "retrieved_at": el["_retrieved_at"],
                        "role": "member",
                    }
                    for member in el["_circuit_members"]
                ]
                row["source_url"] = row["sources"][0]["url"]
                row["facilities"]["coordinate"] = "member_node_nearest_centroid"
            spots[row["slug"]] = row
        if not el.get("_circuit_members"):
            seen_ids.add(identity)

    # Mark fitness-station members so a circuit's individual bars are not separate spots.
    circuit_members = set()
    for row in spots.values():
        if row["slug"].startswith("osm-circuit-"):
            circuit_members.update(row["member_ids"])
    spots = {
        slug: row
        for slug, row in spots.items()
        if slug.startswith("osm-circuit-") or not any(m in circuit_members for m in row["member_ids"])
    }

    by_identity = {}
    for el in elements:
        c = coord(el)
        if not c:
            continue
        by_identity[f"{el['type']}/{el['id']}"] = (el, c)

    unmapped_mentions = []
    for identity, wiki in WIKI.items():
        hit = by_identity.get(identity)
        if not hit:
            failures.append({"file": identity, "error": "wikipedia target not in retrieved OSM"})
            continue
        el, (lat, lng) = hit
        for sport in wiki["sports"]:
            row = base_row(el, sport, lat, lng)
            row["description"] = wiki["description"]
            row["region"] = wiki["region"]
            row["sources"].append(
                {
                    "url": wiki["url"],
                    "licence": wiki["licence"],
                    "retrieved_at": wiki["retrieved_at"],
                    "role": "sport",
                }
            )
            # Primary source for the sport claim is Wikipedia; geometry remains OSM.
            row["source_url"] = wiki["url"]
            row["source_licence"] = wiki["licence"]
            row["retrieved_at"] = wiki["retrieved_at"]
            spots[row["slug"]] = row
        for mention in wiki["unmapped_mentions"]:
            unmapped_mentions.append(
                {
                    "mention": mention,
                    "where": el.get("tags", {}).get("name"),
                    "osm": f"https://www.openstreetmap.org/{identity}",
                    "source": wiki["url"],
                    "reason": "No sport key in CANONICAL_SPORTS, SPORT_REGISTRY, or STRAVA_SPORT_TYPES.",
                }
            )

    rows = sorted(spots.values(), key=lambda r: (r["sport_key"], r["name"], r["slug"]))
    by_sport = defaultdict(int)
    by_licence = defaultdict(int)
    for row in rows:
        by_sport[row["sport_key"]] += 1
        licences = {src["licence"] for src in row["sources"]}
        for lic in licences:
            by_licence[lic] += 1

    manifest = {
        "dataset": "portugal-training-spots",
        "country_scope": COUNTRY,
        "country_attribution": "country=PT because every feature was returned inside a Portugal bounding box. It is collection scope, not an OSM addr:country tag.",
        "coordinate_rule": "approx_lat/approx_lng are the OSM node coordinate or the OSM way/relation center from `out center`. Circuit spots use an actual member node (nearest the member centroid), not a synthetic point.",
        "empty_attribute_rule": "break_type, best_swell, best_wind, hazards, and ideal swell/wind numbers are null. They were not in the retrieved sources. surface/bottom is copied only from the OSM surface tag.",
        "not_retrieved": failures,
        "excluded_shop_elements": skipped_shop,
        "unmapped_sport_tokens": dict(sorted(unmapped_tokens.items())),
        "unmapped_mentions": unmapped_mentions,
        "counts_by_sport": dict(sorted(by_sport.items())),
        "counts_by_licence": dict(sorted(by_licence.items())),
        "spot_count": len(rows),
        "spots": rows,
    }
    MANIFEST.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    MIGRATION.write_text(render_sql(rows))
    print(f"spots {len(rows)}")
    print("by sport", dict(by_sport))
    print("by licence", dict(by_licence))
    print("failures", len(failures))


def anchor_slug(el: dict) -> str:
    members = el.get("_circuit_members") or [f"{el['type']}/{el['id']}"]
    first = members[0].replace("/", "-")
    return first


def render_sql(rows: list[dict]) -> str:
    header = """-- 042: Portugal training spots (Lisbon first) + public-moderation fix.
-- Additive and idempotent. Does not edit 016. Do not apply from the agent to production.
-- Eduardo applies this with 041 at deploy time.
--
-- Public map: user submissions stay PENDING_REVIEW and are not on training_spots_public.
-- Seed rows are COMMUNITY_VERIFIED / certification COMMUNITY (sourced, not MASTER).
-- Secret spots stay off this view. exact_lat/exact_lng stay null on the view.
-- Provenance: source_url, source_licence, retrieved_at, verification_status, sources.
-- Attributes that were not in the source are left null (no invented break type or ideals).

ALTER TABLE public.training_spots
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS source_licence text,
  ADD COLUMN IF NOT EXISTS retrieved_at timestamptz,
  ADD COLUMN IF NOT EXISTS verification_status text,
  ADD COLUMN IF NOT EXISTS sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS break_type text,
  ADD COLUMN IF NOT EXISTS bottom text,
  ADD COLUMN IF NOT EXISTS best_swell text,
  ADD COLUMN IF NOT EXISTS best_wind text,
  ADD COLUMN IF NOT EXISTS hazards text,
  ADD COLUMN IF NOT EXISTS ideal_wave_min_m double precision,
  ADD COLUMN IF NOT EXISTS ideal_wave_max_m double precision,
  ADD COLUMN IF NOT EXISTS best_swell_deg double precision,
  ADD COLUMN IF NOT EXISTS best_wind_deg double precision,
  ADD COLUMN IF NOT EXISTS hazard_wave_m double precision,
  ADD COLUMN IF NOT EXISTS hazard_wind_kmh double precision;

ALTER TABLE public.training_spots DROP CONSTRAINT IF EXISTS training_spots_verification_status_chk;
ALTER TABLE public.training_spots
  ADD CONSTRAINT training_spots_verification_status_chk
  CHECK (
    verification_status IS NULL
    OR verification_status IN ('UNVERIFIED', 'SOURCE_RETRIEVED', 'COMMUNITY', 'FIELD_CHECKED')
  );

ALTER TABLE public.training_spots ALTER COLUMN difficulty DROP NOT NULL;
ALTER TABLE public.training_spots ALTER COLUMN risk DROP NOT NULL;

DROP VIEW IF EXISTS public.training_spots_public;
CREATE VIEW public.training_spots_public AS
SELECT
  id,
  name,
  slug,
  sport_key,
  description,
  NULL::double precision AS exact_lat,
  NULL::double precision AS exact_lng,
  approx_lat,
  approx_lng,
  blur_radius_m,
  visibility,
  access_status,
  difficulty,
  skill_level,
  spot_kind,
  certification_status,
  risk,
  risk_confidence,
  reports_count,
  last_verified_at,
  verified_by,
  verified_at,
  is_secret,
  moderation_state,
  region,
  country,
  surface,
  equipment,
  training_types,
  facilities,
  weather_sensitivity,
  best_time,
  crowd_level,
  parking,
  public_transport,
  safety_notes,
  permission_required,
  access_warning,
  landowner_restriction,
  opening_hours,
  rating_avg,
  review_count,
  photo_count,
  exact_location_visibility,
  source_url,
  source_licence,
  retrieved_at,
  verification_status,
  sources,
  break_type,
  bottom,
  best_swell,
  best_wind,
  hazards,
  ideal_wave_min_m,
  ideal_wave_max_m,
  best_swell_deg,
  best_wind_deg,
  hazard_wave_m,
  hazard_wind_kmh,
  created_at,
  updated_at
FROM public.training_spots
WHERE visibility IN ('PUBLIC', 'APPROXIMATE')
  AND moderation_state IN ('COMMUNITY_VERIFIED', 'VERIFIED')
  AND is_secret IS NOT TRUE
  AND spot_kind <> 'SECRET';

ALTER VIEW public.training_spots_public SET (security_invoker = true);

COMMENT ON VIEW public.training_spots_public IS
  'Public spots only after moderation. Secrets never appear. exact coordinates are always null. Pending submissions stay off this view.';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    GRANT SELECT ON public.training_spots_public TO anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    GRANT SELECT ON public.training_spots_public TO authenticated;
  END IF;
END $$;

DO $$
DECLARE
  cols text := 'id, name, slug, sport_key, description, approx_lat, approx_lng, blur_radius_m,
    visibility, access_status, difficulty, skill_level, spot_kind, certification_status, risk,
    risk_confidence, reports_count, last_verified_at, verified_by, verified_at, is_secret,
    moderation_state, region, country, surface, equipment, training_types, facilities,
    weather_sensitivity, best_time, crowd_level, parking, public_transport, safety_notes,
    permission_required, access_warning, landowner_restriction, opening_hours, rating_avg,
    review_count, photo_count, exact_location_visibility, created_at, updated_at,
    source_url, source_licence, retrieved_at, verification_status, sources,
    break_type, bottom, best_swell, best_wind, hazards,
    ideal_wave_min_m, ideal_wave_max_m, best_swell_deg, best_wind_deg,
    hazard_wave_m, hazard_wind_kmh';
  r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE SELECT ON public.training_spots FROM %I', r);
      EXECUTE format('GRANT SELECT (%s) ON public.training_spots TO %I', cols, r);
    END IF;
  END LOOP;
END $$;

DROP POLICY IF EXISTS training_spots_select_public ON public.training_spots;
CREATE POLICY training_spots_select_public
  ON public.training_spots
  FOR SELECT
  USING (
    visibility IN ('PUBLIC', 'APPROXIMATE')
    AND moderation_state IN ('COMMUNITY_VERIFIED', 'VERIFIED')
    AND is_secret IS NOT TRUE
    AND spot_kind <> 'SECRET'
  );

COMMENT ON POLICY training_spots_select_public ON public.training_spots IS
  'Moderated public rows only. PENDING_REVIEW stays invisible. Exact columns are withheld by column grants.';

"""
    values = []
    for row in rows:
        facilities = json.dumps(row["facilities"], ensure_ascii=False)
        sources = json.dumps(row["sources"], ensure_ascii=False)
        values.append(
            "("
            + ", ".join(
                [
                    sql_str(row["slug"]),
                    sql_str(row["name"]),
                    sql_str(row["sport_key"]),
                    sql_str(row["description"]),
                    sql_num(row["approx_lat"]),
                    sql_num(row["approx_lng"]),
                    sql_str(row["region"]),
                    sql_str(row["country"]),
                    sql_str(row["surface"]),
                    sql_str(row["bottom"]),
                    sql_str(row["access_status"]),
                    sql_str(row["source_url"]),
                    sql_str(row["source_licence"]),
                    sql_str(row["retrieved_at"]),
                    sql_str(facilities) + "::jsonb",
                    sql_str(sources) + "::jsonb",
                ]
            )
            + ")"
        )
    body = """INSERT INTO public.training_spots (
  slug, name, sport_key, description,
  approx_lat, approx_lng,
  region, country, surface, bottom, access_status,
  source_url, source_licence, retrieved_at,
  facilities, sources,
  exact_lat, exact_lng,
  visibility, difficulty, risk,
  creator_id, is_secret, moderation_state,
  spot_kind, certification_status, verification_status,
  break_type, best_swell, best_wind, hazards
)
SELECT
  v.slug::text, v.name::text, v.sport_key::text, v.description::text,
  v.approx_lat::double precision, v.approx_lng::double precision,
  v.region::text, v.country::text, v.surface::text, v.bottom::text, v.access_status::text,
  v.source_url::text, v.source_licence::text, v.retrieved_at::timestamptz,
  v.facilities::jsonb, v.sources::jsonb,
  NULL, NULL,
  'PUBLIC', NULL, NULL,
  'fitconnect-osm-seed', false, 'COMMUNITY_VERIFIED',
  'STANDARD', 'COMMUNITY', 'SOURCE_RETRIEVED',
  NULL, NULL, NULL, NULL
FROM (VALUES
"""
    body += ",\n".join(values)
    body += """
) AS v(
  slug, name, sport_key, description,
  approx_lat, approx_lng,
  region, country, surface, bottom, access_status,
  source_url, source_licence, retrieved_at,
  facilities, sources
)
ON CONFLICT (slug) WHERE slug IS NOT NULL DO UPDATE SET
  name = EXCLUDED.name,
  sport_key = EXCLUDED.sport_key,
  description = EXCLUDED.description,
  approx_lat = EXCLUDED.approx_lat,
  approx_lng = EXCLUDED.approx_lng,
  region = EXCLUDED.region,
  country = EXCLUDED.country,
  surface = EXCLUDED.surface,
  bottom = EXCLUDED.bottom,
  access_status = EXCLUDED.access_status,
  source_url = EXCLUDED.source_url,
  source_licence = EXCLUDED.source_licence,
  retrieved_at = EXCLUDED.retrieved_at,
  facilities = EXCLUDED.facilities,
  sources = EXCLUDED.sources,
  verification_status = EXCLUDED.verification_status,
  moderation_state = EXCLUDED.moderation_state,
  certification_status = EXCLUDED.certification_status,
  updated_at = now();
"""
    return header + body + "\n"


if __name__ == "__main__":
    build()
