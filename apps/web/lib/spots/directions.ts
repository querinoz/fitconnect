import { assertValidLatLng } from "./types";

export type DirectionsMode = "walking" | "bicycling" | "driving" | "transit";

/**
 * Universal directions links to the spot's public coordinate. No origin is sent: the maps app
 * uses the device location only if the user allows it there. No route is computed here, so
 * nothing claims to be the fastest or safest path.
 */
export function directionsLinks(lat: number, lng: number, mode: DirectionsMode = "walking"): { google: string; osm: string; apple: string } | null {
  if (!assertValidLatLng(lat, lng)) return null;
  const dest = `${lat.toFixed(6)},${lng.toFixed(6)}`;
  const osmEngine = mode === "bicycling" ? "fossgis_osrm_bike" : mode === "driving" ? "fossgis_osrm_car" : "fossgis_osrm_foot";
  const appleFlag = mode === "driving" ? "d" : mode === "transit" ? "r" : "w";
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=${encodeURIComponent(mode)}`,
    osm: `https://www.openstreetmap.org/directions?engine=${osmEngine}&route=%3B${encodeURIComponent(dest)}`,
    apple: `https://maps.apple.com/?daddr=${encodeURIComponent(dest)}&dirflg=${appleFlag}`
  };
}
