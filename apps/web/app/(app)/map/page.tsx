"use client";

import { AuthGate } from "@/components/auth-gate";
import { SportsIntelligenceMap } from "@/components/map/sports-intelligence-map";

/** Map fills the viewport above the bar v2 (shell reserves 4.5rem + safe area on /map). */
const MAP_HEIGHT = "calc(100dvh - 4.5rem - env(safe-area-inset-bottom))";

/**
 * Canva Zenith — Sports Intelligence Map™ as a full-bleed product surface.
 * Search, discipline icons, spot/skill chips and the spot sheet float over the map.
 */
function MapPageBody() {
  return (
    <div className="relative overflow-hidden bg-eos-floor md:rounded-[1.25rem]" data-zenith-screen="map">
      <SportsIntelligenceMap height={MAP_HEIGHT} />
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
