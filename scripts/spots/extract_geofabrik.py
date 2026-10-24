#!/usr/bin/env python3
"""Extract sport-relevant OSM objects from a Geofabrik .osm.pbf into Overpass-style JSON.

    python scripts/spots/extract_geofabrik.py portugal-latest.osm.pbf out/portugal-elements.json

Requires pyosmium (pip install osmium). Output elements match Overpass `out center tags`:
{type, id, lat/lon (nodes) or center (ways/relations, bbox centre), tags}. The selectors are
the same as the importer's Overpass query: any `sport=*`, the leisure/amenity/landuse values
implied by the sport mapping, and named route=hiking/mtb/running relations.
Reads the file offline; makes no network calls.
"""
from __future__ import annotations

import json
import sys

import osmium

ROUTES = {"hiking", "mtb", "running"}
LEISURE = {"fitness_station", "fitness_centre", "track", "bathing_place", "swimming_pool", "golf_course"}


def wanted(tags) -> bool:
    if "sport" in tags:
        return True
    if tags.get("leisure") in LEISURE:
        return True
    if tags.get("amenity") == "dojo":
        return True
    if tags.get("landuse") == "winter_sports":
        return True
    return False


def wanted_relation(tags) -> bool:
    if tags.get("type") == "route" and tags.get("route") in ROUTES and "name" in tags:
        return True
    return tags.get("type") == "multipolygon" and wanted(tags)


class RelPass(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.rels = {}
        self.way_to_rels = {}

    def relation(self, r):
        if not wanted_relation(r.tags):
            return
        self.rels[r.id] = {"tags": {t.k: t.v for t in r.tags}, "bbox": None}
        for m in r.members:
            if m.type == "w":
                self.way_to_rels.setdefault(m.ref, []).append(r.id)


class MainPass(osmium.SimpleHandler):
    def __init__(self, relpass: RelPass):
        super().__init__()
        self.out = []
        self.rp = relpass
        self.ts = None

    def node(self, n):
        if n.tags and wanted(n.tags) and n.location.valid():
            self.out.append({"type": "node", "id": n.id, "lat": n.location.lat, "lon": n.location.lon,
                             "tags": {t.k: t.v for t in n.tags}})

    def way(self, w):
        rels = self.rp.way_to_rels.get(w.id)
        keep = bool(w.tags) and wanted(w.tags)
        if not keep and not rels:
            return
        lats, lons = [], []
        for nd in w.nodes:
            if nd.location.valid():
                lats.append(nd.location.lat)
                lons.append(nd.location.lon)
        if not lats:
            return
        bb = (min(lats), min(lons), max(lats), max(lons))
        if keep:
            self.out.append({"type": "way", "id": w.id,
                             "center": {"lat": (bb[0] + bb[2]) / 2, "lon": (bb[1] + bb[3]) / 2},
                             "tags": {t.k: t.v for t in w.tags}})
        for rid in rels or []:
            r = self.rp.rels[rid]
            if r["bbox"] is None:
                r["bbox"] = list(bb)
            else:
                b = r["bbox"]
                r["bbox"] = [min(b[0], bb[0]), min(b[1], bb[1]), max(b[2], bb[2]), max(b[3], bb[3])]


def main(src: str, dst: str) -> None:
    header = osmium.io.Reader(src, osmium.osm.osm_entity_bits.NOTHING).header()
    ts = header.get("osmosis_replication_timestamp") or None
    rp = RelPass()
    rp.apply_file(src)
    mp = MainPass(rp)
    mp.apply_file(src, locations=True, idx="flex_mem")
    for rid, r in rp.rels.items():
        if r["bbox"] is None:
            continue
        b = r["bbox"]
        mp.out.append({"type": "relation", "id": rid,
                       "center": {"lat": (b[0] + b[2]) / 2, "lon": (b[1] + b[3]) / 2}, "tags": r["tags"]})
    with open(dst, "w", encoding="utf-8") as f:
        json.dump({"source": src.split("/")[-1], "osm_base_timestamp": ts, "elements": mp.out}, f)
    print(json.dumps({"elements": len(mp.out), "osm_base_timestamp": ts}))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
