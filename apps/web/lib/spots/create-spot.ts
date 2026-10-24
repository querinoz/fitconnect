import { assertValidLatLng, type SkillLevel } from "./types";
import { isSpotSport } from "./spot-sports";

export const SPOT_VISIBILITIES = ["public", "private", "secret"] as const;
export type SpotVisibility = (typeof SPOT_VISIBILITIES)[number];

export const PUBLIC_MODERATION_STATES = ["COMMUNITY_VERIFIED", "VERIFIED"] as const;

const CELL_DEG = 0.01;

/**
 * Secret spots keep the picked pin on the server only.
 * Clients receive the center of the 0.01° cell that contains the pin
 * (about 1.1 km). That center is a redaction, not a second surveyed point.
 */
export function secretPublicCoordinate(lat: number, lng: number): { approxLat: number; approxLng: number } {
  const center = (value: number) => {
    const snapped = Math.floor(value / CELL_DEG) * CELL_DEG + CELL_DEG / 2;
    return Math.round(snapped * 1e6) / 1e6;
  };
  return { approxLat: center(lat), approxLng: center(lng) };
}

export function isPublicMapSpot(row: {
  visibility: string;
  moderation_state: string;
  is_secret?: boolean | null;
  spot_kind?: string | null;
}): boolean {
  return (
    (row.visibility === "PUBLIC" || row.visibility === "APPROXIMATE") &&
    (PUBLIC_MODERATION_STATES as readonly string[]).includes(row.moderation_state) &&
    row.is_secret !== true &&
    row.spot_kind !== "SECRET"
  );
}

export function ownedDetailCoordinates(row: {
  is_secret?: boolean | null;
  spot_kind?: string | null;
  exact_lat?: number | null;
  exact_lng?: number | null;
}): {
  exactLatAuthorized: number | null;
  exactLngAuthorized: number | null;
  exactCoordinates: "never" | "owner";
} {
  const isSecret = row.is_secret === true || row.spot_kind === "SECRET";
  if (isSecret) {
    return { exactLatAuthorized: null, exactLngAuthorized: null, exactCoordinates: "never" };
  }
  return {
    exactLatAuthorized: row.exact_lat ?? null,
    exactLngAuthorized: row.exact_lng ?? null,
    exactCoordinates: "owner"
  };
}

export type ParsedCreateSpot =
  | { ok: false; error: string; status: number }
  | {
      ok: true;
      name: string;
      sportKey: string;
      description: string;
      visibility: SpotVisibility;
      isSecret: boolean;
      spotKind: "STANDARD" | "SECRET";
      dbVisibility: "PUBLIC" | "PRIVATE";
      moderationState: "PENDING_REVIEW";
      certificationStatus: "UNVERIFIED";
      approxLat: number;
      approxLng: number;
      /** Stored server-side for secret spots. Never copied onto a client DTO. */
      exactLat: number | null;
      exactLng: number | null;
      skillLevel: SkillLevel | null;
      /** Optional details (migration 044). Unknown stays null; nothing is inferred. */
      extraSports: string[];
      indoor: boolean | null;
      accessStatus: SpotAccessStatus;
      difficultyValue: string | null;
      spotType: string | null;
    };

export const SPOT_ACCESS_STATUSES = ["PUBLIC", "PRIVATE", "PERMISSION_REQUIRED", "RESTRICTED", "UNKNOWN"] as const;
export type SpotAccessStatus = (typeof SPOT_ACCESS_STATUSES)[number];
export const USER_SPOT_TYPES = [
  "PITCH", "SPORTS_CENTRE", "SPORTS_HALL", "FITNESS_CENTRE", "OUTDOOR_GYM", "TRACK", "SWIMMING_POOL",
  "BATHING_PLACE", "BEACH_BREAK", "CLIMBING_AREA", "DOJO", "GOLF_COURSE", "SKATEPARK", "WINTER_SPORTS_AREA",
  "ROUTE", "WATER_SPORTS_BASE", "OTHER"
] as const;
/** Self-reported difficulty is stored as community content, never as a verified grade. */
export const COMMUNITY_DIFFICULTY_SYSTEM = "community_reported";

export function parseCreateSpot(body: Record<string, unknown>): ParsedCreateSpot {
  if (body.confirm !== true) return { ok: false, error: "confirmation_required", status: 400 };
  if (
    body.certificationStatus === "MASTER" ||
    body.spotKind === "MASTER" ||
    body.moderationState === "VERIFIED" ||
    body.moderationState === "COMMUNITY_VERIFIED"
  ) {
    return { ok: false, error: "master_requires_verification", status: 403 };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const sportRaw = typeof body.sportKey === "string" ? body.sportKey : typeof body.sport === "string" ? body.sport : "";
  const sportKey = sportRaw.trim().toUpperCase();
  const pinLat = typeof body.approxLat === "number" ? body.approxLat : typeof body.lat === "number" ? body.lat : NaN;
  const pinLng = typeof body.approxLng === "number" ? body.approxLng : typeof body.lng === "number" ? body.lng : NaN;
  if (!name || name.length > 120 || !isSpotSport(sportKey) || !assertValidLatLng(pinLat, pinLng)) {
    return { ok: false, error: "invalid_spot", status: 400 };
  }

  const visibilityRaw = typeof body.visibility === "string" ? body.visibility.toLowerCase() : "public";
  const visibility: SpotVisibility =
    visibilityRaw === "secret" || body.isSecret === true
      ? "secret"
      : visibilityRaw === "private"
        ? "private"
        : visibilityRaw === "public"
          ? "public"
          : "public";
  if (typeof body.visibility === "string" && !SPOT_VISIBILITIES.includes(visibilityRaw as SpotVisibility) && body.isSecret !== true) {
    return { ok: false, error: "invalid_visibility", status: 400 };
  }

  const isSecret = visibility === "secret";
  const approx = isSecret ? secretPublicCoordinate(pinLat, pinLng) : { approxLat: pinLat, approxLng: pinLng };
  const skillRaw = typeof body.skillLevel === "string" ? body.skillLevel.toUpperCase() : "";
  const skillLevel = (["BEGINNER", "AMATEUR", "ADVANCED", "PROFESSIONAL"] as const).includes(
    skillRaw as SkillLevel
  )
    ? (skillRaw as SkillLevel)
    : null;

  const extraRaw = Array.isArray(body.extraSports) ? body.extraSports : [];
  if (extraRaw.length > 5) return { ok: false, error: "too_many_sports", status: 400 };
  const extraSports: string[] = [];
  for (const raw of extraRaw) {
    const id = typeof raw === "string" ? raw.trim().toUpperCase() : "";
    if (!isSpotSport(id)) return { ok: false, error: "invalid_sport", status: 400 };
    if (id !== sportKey && !extraSports.includes(id)) extraSports.push(id);
  }
  const indoor = body.indoor === true ? true : body.indoor === false ? false : null;
  const accessRaw = typeof body.accessStatus === "string" ? body.accessStatus.toUpperCase() : "UNKNOWN";
  if (!(SPOT_ACCESS_STATUSES as readonly string[]).includes(accessRaw)) return { ok: false, error: "invalid_access", status: 400 };
  const difficultyValue =
    typeof body.difficultyValue === "string" && body.difficultyValue.trim()
      ? body.difficultyValue.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 32)
      : null;
  const spotTypeRaw = typeof body.spotType === "string" ? body.spotType.toUpperCase() : null;
  if (spotTypeRaw && !(USER_SPOT_TYPES as readonly string[]).includes(spotTypeRaw)) return { ok: false, error: "invalid_spot_type", status: 400 };

  return {
    ok: true,
    extraSports,
    indoor,
    accessStatus: accessRaw as SpotAccessStatus,
    difficultyValue,
    spotType: spotTypeRaw,
    name,
    sportKey,
    description: typeof body.description === "string" ? body.description.slice(0, 4000) : "",
    visibility,
    isSecret,
    spotKind: isSecret ? "SECRET" : "STANDARD",
    dbVisibility: isSecret || visibility === "private" ? "PRIVATE" : "PUBLIC",
    moderationState: "PENDING_REVIEW",
    certificationStatus: "UNVERIFIED",
    approxLat: approx.approxLat,
    approxLng: approx.approxLng,
    exactLat: isSecret ? pinLat : null,
    exactLng: isSecret ? pinLng : null,
    skillLevel
  };
}
