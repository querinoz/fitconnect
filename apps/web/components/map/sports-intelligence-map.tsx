"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Map, { Layer, Marker, Source, type MapLayerMouseEvent, type MapRef } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  Bike,
  Dumbbell,
  Footprints,
  LocateFixed,
  Mountain,
  Search,
  SlidersHorizontal,
  Tent,
  Waves,
  X,
  type LucideIcon
} from "lucide-react";
import { COLOR_TOKENS } from "@fitconnect/design-tokens";
import { getMapStyleUrl } from "@fitconnect/maps";
import { cn } from "@/lib/utils";
import { dict, type Lang } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n-provider";
import { listSportGroups, type SportId } from "@/lib/sport-intelligence/sport-registry";
import type { SpotKind, SpotSummary, SkillLevel } from "@/lib/spots/types";
import { ZenithSheet } from "@/components/elite-os/zenith-sheet";
import { ensureMapLibreWorker } from "@/lib/maps/maplibre-setup";
import { applyQuickChip, isQuickChipActive, QUICK_CHIPS, type QuickChipId } from "./map-filters";
import { ZenithSpotCard } from "./zenith-spot-card";
import { AddSpotForm } from "./add-spot-form";
import { SpotFloatingWindow } from "./spot-floating-window";
import { SPOT_SPORT_OPTIONS } from "@/lib/spots/spot-sports";
import { conditionCategory, formatObservedClock, formatSpotLine, type ConditionView, type QualityLabel } from "@/lib/spots/condition-rules";

ensureMapLibreWorker();

/** Canva first row: All sports + discipline icons. Full SPORT → GROUP → SPORT selector lives in Filters. */
const QUICK_SPORTS: ReadonlyArray<{ id: SportId; icon: LucideIcon }> = [
  { id: "RUNNING", icon: Footprints },
  { id: "CYCLING", icon: Bike },
  { id: "SWIMMING", icon: Waves },
  { id: "HIKING", icon: Tent },
  { id: "CLIMBING", icon: Mountain },
  { id: "STRENGTH", icon: Dumbbell }
];

const CLOCK_LOCALE: Record<Lang, string> = {
  en: "en-GB",
  pt: "pt-PT",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  it: "it-IT"
};

type LocationState =
  | "LOCATION_LOADING"
  | "LOCATION_AVAILABLE"
  | "LOCATION_DENIED"
  | "LOCATION_UNAVAILABLE";

type ViewMode = "MAP" | "LIST";

/** A spots request that has not answered by now is shown as unavailable (with retry), never as an endless "Loading". */
export const SPOTS_FETCH_TIMEOUT_MS = 12_000;

/** Lisbon and Costa da Caparica in one frame. */
const DEFAULT_VIEW = { latitude: 38.68, longitude: -9.22, zoom: 10.8 };

function markerGlyph(kind: SpotKind): string {
  if (kind === "MASTER") return "★";
  if (kind === "SECRET") return "◇";
  return "●";
}

function markerLabel(kind: SpotKind): string {
  if (kind === "MASTER") return "Master spot";
  if (kind === "SECRET") return "Secret spot (approx)";
  return "Standard spot";
}

export function SportsIntelligenceMap({
  className,
  height = "min(72vh, 640px)",
}: {
  className?: string;
  height?: number | string;
}) {
  const mapStyle = getMapStyleUrl();
  const mapRef = useRef<MapRef>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [sheetH, setSheetH] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [spots, setSpots] = useState<SpotSummary[]>([]);
  const [source, setSource] = useState<"postgres" | "unavailable" | "empty" | "loading">("loading");
  const [kind, setKind] = useState<SpotKind | "ALL">("ALL");
  const [skill, setSkill] = useState<SkillLevel | "ALL">("ALL");
  const [sportGroup, setSportGroup] = useState<string | null>(null);
  const [sport, setSport] = useState<string | null>(null);
  const [selected, setSelected] = useState<SpotSummary | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("MAP");
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [locState, setLocState] = useState<LocationState>("LOCATION_UNAVAILABLE");
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ label: string; lat: number; lng: number }>>([]);
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { lang, t } = useLanguage();
  const [routeStatus, setRouteStatus] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [draftPin, setDraftPin] = useState<{ lat: number; lng: number } | null>(null);
  const [addNotice, setAddNotice] = useState<string | null>(null);
  const [conditions, setConditions] = useState<ConditionView | null>(null);
  const [indoorFilter, setIndoorFilter] = useState<"ALL" | "INDOOR" | "OUTDOOR">("ALL");
  const [ratedOnly, setRatedOnly] = useState(false);
  const [nameQuery, setNameQuery] = useState("");
  const [zoom, setZoom] = useState(DEFAULT_VIEW.zoom);
  const [addCandidate, setAddCandidate] = useState<{ lat: number; lng: number } | null>(null);
  const [routeLine, setRouteLine] = useState<{
    type: "FeatureCollection";
    features: Array<{ type: "Feature"; properties: Record<string, never>; geometry: { type: "LineString"; coordinates: number[][] } }>;
  } | null>(null);

  const groups = useMemo(() => listSportGroups(), []);
  const sportsInGroup = useMemo(() => {
    if (!sportGroup) return [];
    return groups.find((g) => g.id === sportGroup)?.sports ?? [];
  }, [groups, sportGroup]);

  const heightStyle = typeof height === "number" ? `${height}px` : height;

  const fetchSpots = useCallback(
    (bbox?: { west: number; south: number; east: number; north: number }) => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      setSource("loading");
      const params = new URLSearchParams();
      if (bbox) {
        params.set("west", String(bbox.west));
        params.set("south", String(bbox.south));
        params.set("east", String(bbox.east));
        params.set("north", String(bbox.north));
      }
      if (userPos) {
        params.set("lat", String(userPos.lat));
        params.set("lng", String(userPos.lng));
      }
      if (sport) params.set("sport", sport);
      if (kind !== "ALL") params.set("kind", kind);
      if (skill !== "ALL") params.set("skill", skill);
      if (indoorFilter !== "ALL") params.set("indoor", indoorFilter);
      if (ratedOnly) params.set("minRating", "0.5");
      if (nameQuery.trim().length >= 2) params.set("q", nameQuery.trim());
      params.set("limit", "500");

      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        ac.abort();
      }, SPOTS_FETCH_TIMEOUT_MS);

      fetch(`/api/v1/spots?${params}`, { signal: ac.signal, credentials: "include" })
        .then(async (res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json() as Promise<{
            spots: SpotSummary[];
            source: "postgres" | "unavailable" | "empty";
          }>;
        })
        .then((data) => {
          setSpots(data.spots ?? []);
          setSource(data.source ?? "empty");
        })
        .catch((err: unknown) => {
          // A newer request superseded this one: leave state to it. A timeout is a real failure.
          if (!timedOut && err instanceof DOMException && err.name === "AbortError") return;
          setSpots([]);
          setSource("unavailable");
        })
        .finally(() => clearTimeout(timer));
    },
    [kind, skill, sport, userPos, indoorFilter, ratedOnly, nameQuery]
  );

  const scheduleFetchFromMap = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const map = mapRef.current?.getMap();
      if (!map) {
        fetchSpots();
        return;
      }
      const b = map.getBounds();
      fetchSpots({
        west: b.getWest(),
        south: b.getSouth(),
        east: b.getEast(),
        north: b.getNorth(),
      });
    }, 350);
  }, [fetchSpots]);

  useEffect(() => {
    scheduleFetchFromMap();
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [scheduleFetchFromMap]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const resize = () => mapRef.current?.getMap()?.resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const t = window.setTimeout(resize, 80);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const el = sheetRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setSheetH(el.getBoundingClientRect().height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setLocState("LOCATION_UNAVAILABLE");
      return;
    }
    setLocState("LOCATION_LOADING");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPos(next);
        setLocState("LOCATION_AVAILABLE");
        mapRef.current?.flyTo({ center: [next.lng, next.lat], zoom: 12.5, duration: 800 });
      },
      () => setLocState("LOCATION_DENIED"),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const runSearch = async () => {
    const q = searchQ.trim();
    setNameQuery(q.length >= 2 ? q : "");
    if (q.length < 2) return;
    setSearchStatus("LOADING");
    try {
      const res = await fetch(`/api/v1/geo?action=geocode&q=${encodeURIComponent(q)}`, {
        credentials: "include",
      });
      const data = (await res.json()) as {
        status: string;
        results: Array<{ label: string; lat: number; lng: number }>;
      };
      setSearchStatus(data.status);
      setSearchResults(data.results ?? []);
      if (data.results?.[0]) {
        mapRef.current?.flyTo({
          center: [data.results[0].lng, data.results[0].lat],
          zoom: 13,
          duration: 700,
        });
      }
    } catch {
      setSearchStatus("ERROR");
      setSearchResults([]);
    }
  };

  const requestRoute = async (mode: "walk" | "bike" | "drive") => {
    if (!userPos || !selected) {
      setRouteStatus("UNAVAILABLE");
      return;
    }
    setRouteStatus("LOADING");
    setRouteLine(null);
    const params = new URLSearchParams({
      action: "route",
      fromLat: String(userPos.lat),
      fromLng: String(userPos.lng),
      toLat: String(selected.approxLat),
      toLng: String(selected.approxLng),
      mode,
    });
    try {
      const res = await fetch(`/api/v1/geo?${params}`, { credentials: "include" });
      const data = (await res.json()) as {
        status: string;
        route: {
          distanceM: number;
          durationSec: number;
          geometry: { type: "LineString"; coordinates: number[][] } | null;
        } | null;
        message?: string;
      };
      setRouteStatus(data.status);
      if (data.route?.geometry) {
        setRouteLine({
          type: "FeatureCollection",
          features: [{ type: "Feature", properties: {}, geometry: data.route.geometry }],
        });
      }
    } catch {
      setRouteStatus("ERROR");
    }
  };

  const clusterGeoJson = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: spots.map((s) => ({
        type: "Feature" as const,
        properties: {
          id: s.id,
          kind: s.spotKind,
          name: s.name,
        },
        geometry: {
          type: "Point" as const,
          coordinates: [s.approxLng, s.approxLat],
        },
      })),
    }),
    [spots]
  );

  const featured = selected ?? spots[0] ?? null;
  /** DOM pins only when few enough to stay smooth; otherwise clusters + a GL point layer. */
  const showDomMarkers = zoom >= 13 || spots.length <= 120;

  useEffect(() => {
    if (!featured || addOpen) {
      setConditions(null);
      return;
    }
    const ac = new AbortController();
    const params = new URLSearchParams({
      id: featured.id,
      lat: String(featured.approxLat),
      lng: String(featured.approxLng),
      sport: featured.sportKey
    });
    fetch(`/api/v1/spots/conditions?${params}`, { signal: ac.signal, credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ conditions: ConditionView }>;
      })
      .then((body) => setConditions(body.conditions))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setConditions({
          status: "UNAVAILABLE",
          category: conditionCategory(featured.sportKey),
          label: "UNAVAILABLE",
          waveHeightM: null,
          wavePeriodS: null,
          windSpeedKmh: null,
          windCardinal: null,
          temperatureC: null,
          precipitationMm: null,
          indoor: false,
          observedAt: new Date().toISOString(),
          source: "open-meteo"
        });
      });
    return () => ac.abort();
  }, [featured, addOpen]);

  const sportNames = dict[lang].spotSport as Record<string, string>;
  const quality = {
    GOOD: t("spot", "qualityGood"),
    FAIR: t("spot", "qualityFair"),
    POOR: t("spot", "qualityPoor"),
    DANGEROUS: t("spot", "qualityDangerous"),
    UNAVAILABLE: t("spot", "qualityUnavailable")
  } satisfies Record<QualityLabel, string>;
  const conditionLine = featured && conditions
    ? formatSpotLine({
        sportKey: featured.sportKey,
        sportName: sportNames[featured.sportKey] ?? featured.sportKey,
        name: featured.name,
        breakType: featured.breakType,
        bottom: featured.bottom,
        conditions,
        observedClock: conditions.observedAt
          ? formatObservedClock(
              conditions.observedAt,
              CLOCK_LOCALE[lang],
              Intl.DateTimeFormat().resolvedOptions().timeZone
            )
          : null,
        labels: {
          waves: t("spot", "waves"),
          period: t("spot", "period"),
          wind: t("spot", "wind"),
          temperature: t("spot", "temperature"),
          precipitation: t("spot", "precipitation"),
          indoor: t("spot", "indoor"),
          quality,
          surfaces: dict[lang].spotSurface
        }
      })
    : null;
  const statusNotice =
    source === "unavailable"
      ? { tone: "alert" as const, text: t("spot", "noticeUnavailable") }
      : kind === "SECRET"
        ? { tone: "muted" as const, text: t("spot", "noticeSecret") }
        : locState === "LOCATION_DENIED"
          ? { tone: "muted" as const, text: t("spot", "noticeLocation") }
          : searchStatus === "NOT_CONFIGURED" || searchStatus === "QUOTA_EXHAUSTED"
            ? {
                tone: "muted" as const,
                text: t("spot", searchStatus === "QUOTA_EXHAUSTED" ? "noticeSearchQuota" : "noticeSearchNotConfigured")
              }
            : null;

  const sportLabel = (id: string) => sportNames[id] ?? id;
  const chipLabel = (id: QuickChipId) => {
    if (id === "ALL") return t("spot", "chipAll");
    if (id === "MASTER") return t("spot", "chipMaster");
    if (id === "SECRET") return t("spot", "chipSecret");
    if (id === "BEGINNER") return t("spot", "chipBeginner");
    if (id === "AMATEUR") return t("spot", "chipAmateur");
    return t("spot", "chipPro");
  };

  return (
    <div
      className={cn("relative isolate overflow-hidden", className)}
      style={{
        height: heightStyle,
        minHeight: 480,
        ["--map-sheet-h" as string]: sheetH != null ? `${Math.round(sheetH)}px` : undefined
      }}
      data-testid="sports-intelligence-map"
      data-source={source}
    >
      {/* Map layer (full bleed) */}
      <div ref={wrapRef} className="absolute inset-0 z-0" aria-hidden={viewMode === "LIST" ? true : undefined}>
        <Map
          ref={mapRef}
          initialViewState={DEFAULT_VIEW}
          mapStyle={mapStyle}
          attributionControl={{ compact: true }}
          style={{ width: "100%", height: "100%" }}
          onLoad={(e) => {
            e.target.resize();
            scheduleFetchFromMap();
          }}
          onMoveEnd={(e) => {
            setZoom(e.viewState.zoom);
            scheduleFetchFromMap();
          }}
          interactiveLayerIds={["clusters", "unclustered-spots"]}
          onClick={(event: MapLayerMouseEvent) => {
            if (addOpen) {
              setDraftPin({ lat: event.lngLat.lat, lng: event.lngLat.lng });
              return;
            }
            const feature = event.features?.[0];
            if (feature?.layer?.id === "clusters") {
              const map = mapRef.current?.getMap();
              const src = map?.getSource("spots-cluster") as unknown as { getClusterExpansionZoom?: (id: number) => Promise<number> } | undefined;
              const clusterId = Number(feature.properties?.cluster_id);
              const coords = (feature.geometry as { coordinates?: [number, number] }).coordinates;
              void src?.getClusterExpansionZoom?.(clusterId).then((z) => {
                if (coords) mapRef.current?.easeTo({ center: coords, zoom: z, duration: 500 });
              });
              return;
            }
            if (feature?.layer?.id === "unclustered-spots") {
              const hit = spots.find((x) => x.id === feature.properties?.id);
              if (hit) {
                setSelected(hit);
                setAddCandidate(null);
              }
              return;
            }
            if (selected) {
              setSelected(null);
              return;
            }
            setAddCandidate({ lat: event.lngLat.lat, lng: event.lngLat.lng });
          }}
        >
          <Source
            id="spots-cluster"
            type="geojson"
            data={clusterGeoJson}
            cluster
            clusterMaxZoom={14}
            clusterRadius={48}
          >
            <Layer
              id="clusters"
              type="circle"
              filter={["has", "point_count"]}
              paint={{
                "circle-color": COLOR_TOKENS.iris,
                "circle-radius": ["step", ["get", "point_count"], 16, 10, 22, 30, 28],
                "circle-opacity": 0.85
              }}
            />
            <Layer
              id="cluster-count"
              type="symbol"
              filter={["has", "point_count"]}
              layout={{
                "text-field": "{point_count_abbreviated}",
                "text-size": 12
              }}
              paint={{ "text-color": COLOR_TOKENS.floor }}
            />
            {!showDomMarkers ? (
              <Layer
                id="unclustered-spots"
                type="circle"
                filter={["!", ["has", "point_count"]]}
                paint={{
                  "circle-color": COLOR_TOKENS.voltline,
                  "circle-radius": 6,
                  "circle-stroke-width": 2,
                  "circle-stroke-color": COLOR_TOKENS.floor
                }}
              />
            ) : null}
          </Source>
          {routeLine ? (
            <Source id="route" type="geojson" data={routeLine}>
              <Layer
                id="route-line"
                type="line"
                paint={{
                  "line-color": COLOR_TOKENS.voltline,
                  "line-width": 3,
                  "line-opacity": 0.9
                }}
              />
            </Source>
          ) : null}
          {(showDomMarkers ? spots : []).map((s) => (
            <Marker
              key={s.id}
              latitude={s.approxLat}
              longitude={s.approxLng}
              anchor="center"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setSelected(s);
              }}
            >
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelected(s);
                  setAddCandidate(null);
                }}
                className={cn(
                  "flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold shadow-lg",
                  s.spotKind === "MASTER" && "border-eos-voltline bg-eos-floor text-eos-voltline",
                  s.spotKind === "STANDARD" && "border-white/70 bg-eos-iris/70 text-white",
                  s.spotKind === "SECRET" && "border-eos-iris bg-eos-floor text-eos-iris",
                  selected?.id === s.id && "ring-4 ring-eos-voltline/30"
                )}
                aria-label={`${markerLabel(s.spotKind)}: ${s.name}`}
              >
                <span aria-hidden>{markerGlyph(s.spotKind)}</span>
              </button>
            </Marker>
          ))}
          {draftPin ? (
            <Marker latitude={draftPin.lat} longitude={draftPin.lng} anchor="center">
              <span className="block size-4 rounded-full border-2 border-eos-floor bg-eos-voltline" aria-label="New spot pin" />
            </Marker>
          ) : null}
          {userPos ? (
            <Marker latitude={userPos.lat} longitude={userPos.lng} anchor="center">
              <span
                className="block size-3.5 rounded-full border-2 border-white bg-eos-telemetry ring-8 ring-eos-telemetry/25"
                aria-label="Your location"
              />
            </Marker>
          ) : null}
        </Map>
      </div>

      {/* Top chrome: search capsule + chip rows (Canva) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 space-y-2.5 bg-gradient-to-b from-eos-floor via-eos-floor/80 to-transparent px-4 pb-6 pt-3">
        <form
          role="search"
          className="pointer-events-auto flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void runSearch();
          }}
        >
          <label className="flex min-h-12 flex-1 items-center gap-2.5 rounded-full border border-white/10 bg-eos-carbon/80 px-4 backdrop-blur-md">
            <Search className="h-4 w-4 shrink-0 text-white/45" aria-hidden />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder={t("zenith", "mapSearch")}
              aria-label={t("zenith", "mapSearch")}
              enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            aria-label={t("zenith", "filters")}
            aria-expanded={filtersOpen}
            aria-controls="map-filters"
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-eos-carbon/80 text-white/75 backdrop-blur-md hover:text-white"
          >
            <SlidersHorizontal className="h-5 w-5" aria-hidden />
          </button>
        </form>

        <div
          className="pointer-events-auto -mx-4 flex gap-2 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label={t("zenith", "discipline")}
        >
          <button
            type="button"
            aria-pressed={sport === null}
            onClick={() => {
              setSport(null);
              setSportGroup(null);
            }}
            className="zenith-chip min-h-11 shrink-0 rounded-2xl px-3 text-center text-[11px] leading-tight"
          >
            {t("spot", "allSports")}
          </button>
          {QUICK_SPORTS.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={sport === id}
              aria-label={sportLabel(id)}
              title={sportLabel(id)}
              onClick={() => {
                setSport(sport === id ? null : id);
                setSportGroup(null);
              }}
              className="zenith-chip size-11 shrink-0 justify-center rounded-2xl p-0"
            >
              <Icon className="h-5 w-5" aria-hidden />
            </button>
          ))}
        </div>

        <div
          className="pointer-events-auto -mx-4 flex gap-2 overflow-x-auto px-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label={`${t("zenith", "spotKind")} / ${t("zenith", "skillLevel")}`}
        >
          {QUICK_CHIPS.map(({ id }) => (
            <button
              key={id}
              type="button"
              aria-pressed={isQuickChipActive(id, { kind, skill })}
              onClick={() => {
                const next = applyQuickChip(id, { kind, skill });
                setKind(next.kind);
                setSkill(next.skill);
              }}
              className="zenith-chip shrink-0"
            >
              {chipLabel(id)}
            </button>
          ))}
        </div>

        {statusNotice ? (
          <p
            role="status"
            className={cn(
              "pointer-events-auto inline-flex max-w-full rounded-2xl border px-3 py-2 text-xs backdrop-blur-md",
              statusNotice.tone === "alert"
                ? "border-eos-alert/40 bg-eos-alert/10 text-eos-alert"
                : "border-white/10 bg-eos-carbon/80 text-white/70"
            )}
          >
            {statusNotice.text}
          </p>
        ) : null}
      </div>

      {/* List view replaces the map surface, not the chrome */}
      {viewMode === "LIST" ? (
        <ul
          className="absolute inset-x-0 bottom-0 top-44 z-20 space-y-2 overflow-y-auto bg-eos-floor px-4 pb-6 pt-2"
          aria-label="Spot list"
        >
          {spots.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="zenith-card w-full p-3 text-left"
                onClick={() => {
                  setSelected(s);
                  setViewMode("MAP");
                }}
              >
                <ZenithSpotCard spot={s} compact />
              </button>
            </li>
          ))}
          {spots.length === 0 ? <li className="pt-4 text-sm text-white/55">{t("spot", "noSpots")}</li> : null}
        </ul>
      ) : null}

      {/* Locate-me control (Canva: arrow button bottom-right of map) */}
      <button
        type="button"
        onClick={locate}
        aria-label={t("zenith", "nearMe")}
        className="absolute bottom-[calc(var(--map-sheet-h,13rem)+0.75rem)] right-4 z-10 flex size-12 items-center justify-center rounded-full border border-white/10 bg-eos-carbon/85 text-white/80 backdrop-blur-md hover:text-white"
      >
        <LocateFixed className={cn("h-5 w-5", locState === "LOCATION_LOADING" && "animate-pulse")} aria-hidden />
      </button>

      <button
        type="button"
        onClick={() => {
          setAddOpen(true);
          setAddNotice(null);
          setSelected(null);
        }}
        className="absolute bottom-[calc(var(--map-sheet-h,13rem)+0.75rem)] left-4 z-10 min-h-12 rounded-full bg-eos-voltline px-4 text-sm font-semibold text-eos-floor"
        data-testid="add-spot-open"
      >
        {t("spot", "addSpot")}
      </button>

      {/* Bottom sheet: selected spot, else the first spot in view, else an honest state */}
      {addCandidate && !addOpen && !selected ? (
        <div className="absolute inset-x-0 bottom-[calc(var(--map-sheet-h,13rem)+4.5rem)] z-20 flex justify-center px-4" data-testid="add-spot-here">
          <div className="flex items-center gap-2 rounded-full border border-[#26384D] bg-[#0B111C] p-1.5 pl-4 shadow-xl">
            <span className="text-xs text-white/70">{lang === "pt" ? "Novo local aqui?" : "New place here?"}</span>
            <button
              type="button"
              className="min-h-10 rounded-full bg-eos-voltline px-4 text-xs font-semibold text-eos-floor"
              onClick={() => {
                setDraftPin(addCandidate);
                setAddCandidate(null);
                setAddOpen(true);
                setAddNotice(null);
              }}
            >
              {lang === "pt" ? "Adicionar spot aqui" : "Add spot here"}
            </button>
            <button type="button" aria-label={t("spot", "close")} className="flex size-10 items-center justify-center text-white/50" onClick={() => setAddCandidate(null)}>
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : null}

      {selected && !addOpen ? (
        <SpotFloatingWindow key={selected.id} spot={selected} userPos={userPos} onClose={() => setSelected(null)} />
      ) : null}

      <div ref={sheetRef} className={cn("absolute inset-x-0 bottom-0 z-10", selected && !addOpen && "hidden")}>
      <ZenithSheet
        aria-label={addOpen ? t("spot", "addSpotTitle") : featured ? featured.name : t("spot", "spots")}
        data-testid="spot-detail"
        data-state={addOpen ? "ADD" : featured ? "SPOT" : source === "loading" ? "LOADING" : source === "unavailable" ? "UNAVAILABLE" : "EMPTY"}
      >
        {addOpen ? (
          <AddSpotForm
            lat={draftPin?.lat ?? null}
            lng={draftPin?.lng ?? null}
            onCancel={() => setAddOpen(false)}
            onCreated={(message) => {
              setAddNotice(message);
              setAddOpen(false);
              setDraftPin(null);
              scheduleFetchFromMap();
            }}
          />
        ) : featured ? (
          <div className="relative">
            {selected ? (
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t("spot", "closeDetail")}
                className="absolute -right-1 -top-1 z-10 flex size-10 items-center justify-center rounded-full text-white/50 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
            {addNotice ? (
              <p className="mb-2 text-xs text-white/70" role="status">
                {addNotice}
              </p>
            ) : null}
            <ZenithSpotCard
              spot={featured}
              conditionLine={conditionLine}
              onNavigate={() => {
                if (!selected) setSelected(featured);
                if (!userPos) {
                  // Routing needs the athlete's position: ask for it instead of failing silently.
                  setRouteStatus("LOCATION_REQUIRED");
                  locate();
                  return;
                }
                void requestRoute("walk");
              }}
            />
            {routeStatus === "LOCATION_REQUIRED" ? (
              <p className="mt-2 text-xs text-white/55" role="status">
                Enable location to request a route.
              </p>
            ) : routeStatus && routeStatus !== "AVAILABLE" ? (
              <p className="mt-2 text-xs text-white/55" role="status">
                Routing {routeStatus}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex min-h-24 flex-col items-center justify-center gap-1 pb-2 text-center" role="status">
            <p className="text-sm font-semibold text-white">
              {source === "loading"
                ? t("spot", "loadingSpots")
                : source === "unavailable"
                  ? t("spot", "spotsUnavailable")
                  : t("spot", "spotsEmpty")}
            </p>
            <p className="text-xs text-white/50">
              {addNotice
                ? addNotice
                : source === "unavailable"
                  ? t("spot", "spotsUnavailableHint")
                  : t("spot", "spotsPanHint")}
            </p>
            {source === "unavailable" && !addNotice ? (
              <button
                type="button"
                data-testid="spots-retry"
                onClick={scheduleFetchFromMap}
                className="mt-1 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C8FF00]"
              >
                {t("spot", "spotsRetry")}
              </button>
            ) : null}
          </div>
        )}
      </ZenithSheet>
      </div>

      {/* Filters sheet: full SPORT → GROUP → SPORT selector, spot type, skill, view mode */}
      {filtersOpen ? (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-eos-floor/60" onClick={() => setFiltersOpen(false)}>
          <ZenithSheet
            id="map-filters"
            role="dialog"
            aria-modal="true"
            aria-label={t("zenith", "filters")}
            className="max-h-[80%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4 pb-2">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">{t("zenith", "filters")}</h2>
                <button
                  type="button"
                  className="zenith-btn-primary min-h-10 px-4 text-xs"
                  onClick={() => setFiltersOpen(false)}
                >
                  {t("zenith", "closeFilters")}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" className="zenith-chip" onClick={locate}>
                  <LocateFixed className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                  {t("zenith", "nearMe")}
                </button>
                <button
                  type="button"
                  className="zenith-chip"
                  aria-pressed={viewMode === "MAP"}
                  onClick={() => setViewMode("MAP")}
                >
                  {t("zenith", "mapView")}
                </button>
                <button
                  type="button"
                  className="zenith-chip"
                  aria-pressed={viewMode === "LIST"}
                  onClick={() => setViewMode("LIST")}
                >
                  {t("zenith", "listView")}
                </button>
              </div>

              <fieldset className="space-y-2">
                <legend className="zenith-section-label mb-2">{t("zenith", "spotKind")}</legend>
                <div className="flex flex-wrap gap-2">
                  {(["ALL", "MASTER", "SECRET", "STANDARD"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className="zenith-chip"
                      aria-pressed={kind === k}
                      onClick={() => setKind(k)}
                    >
                      {k === "ALL"
                        ? t("spot", "chipAll")
                        : k === "MASTER"
                          ? t("spot", "chipMaster")
                          : k === "SECRET"
                            ? t("spot", "chipSecret")
                            : t("spot", "chipStandard")}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="zenith-section-label mb-2">{t("zenith", "skillLevel")}</legend>
                <div className="flex flex-wrap gap-2">
                  {(["ALL", "BEGINNER", "AMATEUR", "ADVANCED", "PROFESSIONAL"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      className="zenith-chip"
                      aria-pressed={skill === lvl}
                      onClick={() => setSkill(lvl)}
                    >
                      {lvl === "ALL"
                        ? t("spot", "chipAll")
                        : lvl === "BEGINNER"
                          ? t("spot", "chipBeginner")
                          : lvl === "AMATEUR"
                            ? t("spot", "chipAmateur")
                            : lvl === "ADVANCED"
                              ? t("spot", "chipAdvanced")
                              : t("spot", "chipPro")}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="zenith-section-label mb-2">{lang === "pt" ? "Interior / exterior" : "Indoor / outdoor"}</legend>
                <div className="flex flex-wrap gap-2">
                  {(["ALL", "INDOOR", "OUTDOOR"] as const).map((v) => (
                    <button key={v} type="button" className="zenith-chip" aria-pressed={indoorFilter === v} onClick={() => setIndoorFilter(v)} data-testid={`filter-indoor-${v.toLowerCase()}`}>
                      {v === "ALL" ? t("spot", "chipAll") : v === "INDOOR" ? (lang === "pt" ? "Interior" : "Indoor") : lang === "pt" ? "Exterior" : "Outdoor"}
                    </button>
                  ))}
                  <button type="button" className="zenith-chip" aria-pressed={ratedOnly} onClick={() => setRatedOnly((v) => !v)} data-testid="filter-rated">
                    {lang === "pt" ? "Com avaliações" : "Rated"}
                  </button>
                </div>
              </fieldset>

              <fieldset className="space-y-2" data-testid="filter-all-sports">
                <legend className="zenith-section-label mb-2">{lang === "pt" ? "Todas as modalidades" : "All sports"}</legend>
                <div className="flex flex-wrap gap-2">
                  {SPOT_SPORT_OPTIONS.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      className="zenith-chip"
                      aria-pressed={sport === sp.id}
                      data-sport={sp.id}
                      onClick={() => {
                        setSport(sport === sp.id ? null : sp.id);
                        setSportGroup(null);
                      }}
                    >
                      {sportLabel(sp.id)}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="space-y-2">
                <legend className="zenith-section-label mb-2">{t("zenith", "discipline")}</legend>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Sport group">
                  {groups.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      className="zenith-chip"
                      aria-pressed={sportGroup === g.id}
                      onClick={() => {
                        setSportGroup(g.id === sportGroup ? null : g.id);
                        setSport(null);
                      }}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
                {sportsInGroup.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label={t("spot", "sport")}>
                    {sportsInGroup.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        className="zenith-chip"
                        aria-pressed={sport === sp.id}
                        onClick={() => setSport(sport === sp.id ? null : sp.id)}
                      >
                        {sportLabel(sp.id)}
                      </button>
                    ))}
                  </div>
                ) : null}
              </fieldset>
            </div>
          </ZenithSheet>
        </div>
      ) : null}

      {searchResults.length > 0 ? (
        <ul className="sr-only" aria-live="polite">
          {searchResults.map((r) => (
            <li key={`${r.lat}-${r.lng}`}>{r.label}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
