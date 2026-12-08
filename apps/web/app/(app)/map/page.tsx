"use client";

import { AuthGate } from "@/components/auth-gate";
import { SportsIntelligenceMap } from "@/components/map/sports-intelligence-map";

/**
 * Canva Zenith — Sports Intelligence Map™ as a full-bleed product surface.
 * Search, discipline icons, spot/skill chips and the spot sheet float over the map.
 * Phone height sits above the bottom bar. Desktop fills the floating shell.
 */
function MapPageBody() {
  return (
    <div
      className="zenith-map-stage relative overflow-hidden bg-eos-floor md:rounded-[1.25rem]"
      data-zenith-screen="map"
      data-testid="zenith-map-stage"
      data-glass="1"
    >
      <div className="zenith-map-stage__chrome" aria-hidden="true" data-testid="zenith-map-stage-chrome" />
      <SportsIntelligenceMap height="100%" />
    </div>
  );
}

export default function MapPage() {
  return (
    <AuthGate roles={["athlete", "admin"]}>
      <MapPageBody />
    </AuthGate>
  );
}
