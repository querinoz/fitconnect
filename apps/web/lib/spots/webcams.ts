/**
 * Webcams near a spot. Provider adapter so another source can be added without touching the
 * Spot Details UI. Windy Webcams API v3 is the first adapter (server-only key
 * WINDY_WEBCAMS_API_KEY). Image URLs are tokenised and expire (10-15 min on the free tier),
 * so they are fetched fresh per request and never persisted. Free tier terms: link to / embed
 * from windy.com, limited image size.
 */

export type Webcam = {
  provider: "windy";
  id: string;
  title: string;
  distanceKm: number | null;
  live: boolean;
  previewUrl: string | null;
  playerUrl: string | null;
  detailUrl: string;
  lastUpdatedAt: string | null;
  attribution: string;
};

export type WebcamLookup =
  | { status: "OK"; webcams: Webcam[]; provider: string }
  | { status: "NOT_CONFIGURED" | "NONE_FOUND" | "RATE_LIMITED" | "PROVIDER_ERROR"; webcams: []; provider: string };

export interface WebcamProvider {
  readonly id: string;
  nearby(lat: number, lng: number, radiusKm: number, signal?: AbortSignal): Promise<WebcamLookup>;
}

type FetchFn = (url: string, init: { headers: Record<string, string>; signal?: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

type WindyCam = {
  webcamId?: number | string;
  title?: string;
  status?: string;
  lastUpdatedOn?: string;
  location?: { latitude?: number; longitude?: number };
  images?: { current?: { preview?: string; thumbnail?: string } };
  player?: { live?: string | null; day?: string | null };
  urls?: { detail?: string };
};

function distanceKm(aLat: number, aLng: number, bLat?: number, bLng?: number): number | null {
  if (bLat == null || bLng == null) return null;
  const r = (d: number) => (d * Math.PI) / 180;
  const s = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(s)) * 10) / 10;
}

export class WindyWebcamsProvider implements WebcamProvider {
  readonly id = "windy";
  constructor(private readonly apiKey: string | undefined, private readonly fetchFn: FetchFn = fetch as unknown as FetchFn) {}

  async nearby(lat: number, lng: number, radiusKm: number, signal?: AbortSignal): Promise<WebcamLookup> {
    if (!this.apiKey || this.apiKey.includes("PASTE_")) return { status: "NOT_CONFIGURED", webcams: [], provider: this.id };
    const radius = Math.min(Math.max(Math.round(radiusKm), 1), 50);
    const url =
      `https://api.windy.com/webcams/api/v3/webcams?nearby=${lat.toFixed(5)},${lng.toFixed(5)},${radius}` +
      `&include=images,location,player,urls&limit=5&lang=pt`;
    let res;
    try {
      res = await this.fetchFn(url, { headers: { "x-windy-api-key": this.apiKey }, signal });
    } catch {
      return { status: "PROVIDER_ERROR", webcams: [], provider: this.id };
    }
    if (res.status === 429) return { status: "RATE_LIMITED", webcams: [], provider: this.id };
    if (!res.ok) return { status: "PROVIDER_ERROR", webcams: [], provider: this.id };
    let body: { webcams?: WindyCam[] };
    try {
      body = (await res.json()) as { webcams?: WindyCam[] };
    } catch {
      return { status: "PROVIDER_ERROR", webcams: [], provider: this.id };
    }
    const webcams: Webcam[] = (body.webcams ?? [])
      .filter((w) => w.webcamId != null && (w.status ?? "active") === "active")
      .map((w) => {
        const id = String(w.webcamId);
        return {
          provider: "windy" as const,
          id,
          title: (w.title ?? "Webcam").slice(0, 120),
          distanceKm: distanceKm(lat, lng, w.location?.latitude, w.location?.longitude),
          live: typeof w.player?.live === "string" && w.player.live.length > 0,
          previewUrl: w.images?.current?.preview ?? null,
          playerUrl: w.player?.live || w.player?.day || null,
          detailUrl: w.urls?.detail ?? `https://www.windy.com/webcams/${encodeURIComponent(id)}`,
          lastUpdatedAt: w.lastUpdatedOn ?? null,
          attribution: "Webcams provided by windy.com"
        };
      });
    if (webcams.length === 0) return { status: "NONE_FOUND", webcams: [], provider: this.id };
    return { status: "OK", webcams, provider: this.id };
  }
}

/** Sports where a nearby outdoor camera is useful context. Indoor facilities never get one. */
export const WEBCAM_RELEVANT_SPORTS = new Set([
  "SURF", "KITESURF", "WINDSURF", "SAIL", "PADDLE", "ROWING", "SWIM_OPEN", "SKIING", "SNOWBOARD",
  "CLIMBING", "HIKING", "TRAIL_RUNNING", "MOUNTAIN_BIKING"
]);

export function webcamProviderFromEnv(env: NodeJS.ProcessEnv = process.env): WebcamProvider {
  return new WindyWebcamsProvider(env.WINDY_WEBCAMS_API_KEY?.trim() || undefined);
}
