import { getPgPool, pgQuery } from "@/lib/db/pg-pool";
import {
  coachMayAccessAthlete as memoryAccess,
  listCoachAthletes as memoryList,
  revokeCoachAthleteLink as memoryRevoke,
  upsertCoachAthleteLink as memoryUpsert,
  type CoachAccessResult,
  type CoachAthleteLink
} from "./roster-acl";

/**
 * Coach ↔ athlete relationships, persisted in public.coach_athlete_links (migration 040).
 * Access = relationship + athlete consent + scope (+ the caller's live coach entitlement, checked by
 * the API gate before any call here). Without DATABASE_URL the in-memory ACL is used (tests / LOCAL_DEMO).
 */
export type Scope = CoachAthleteLink["scopes"][number];
export const SCOPES: readonly Scope[] = ["training", "recovery", "performance", "nutrition", "notes"];

type LinkRow = {
  coach_uid: string;
  athlete_uid: string;
  status: "INVITED" | "ACTIVE" | "DECLINED" | "ENDED";
  scopes: string[];
  athlete_consent_at: string | null;
  ended_at: string | null;
};

function persisted(): boolean {
  return getPgPool() !== null;
}

export function sanitizeScopes(input: unknown): Scope[] {
  if (!Array.isArray(input)) return ["training"];
  const out = input.filter((s): s is Scope => SCOPES.includes(s as Scope));
  return out.length ? Array.from(new Set(out)) : ["training"];
}

function toLink(row: LinkRow): CoachAthleteLink {
  return {
    coachId: row.coach_uid,
    athleteId: row.athlete_uid,
    scopes: sanitizeScopes(row.scopes),
    active: row.status === "ACTIVE",
    revokedAt: row.ended_at,
    athleteConsentAt: row.athlete_consent_at
  };
}

export async function listAuthorizedAthletes(coachId: string): Promise<CoachAthleteLink[]> {
  if (!persisted()) return memoryList(coachId);
  const rows = await pgQuery<LinkRow>(
    `select coach_uid, athlete_uid, status, scopes, athlete_consent_at, ended_at
       from public.coach_athlete_links
      where coach_uid = $1 and status = 'ACTIVE' and athlete_consent_at is not null
      order by updated_at desc`,
    [coachId]
  );
  return rows.map(toLink);
}

export async function coachCanAccessAthlete(params: {
  coachId: string;
  athleteId: string;
  scope: Scope;
}): Promise<CoachAccessResult> {
  if (!persisted()) return memoryAccess(params);
  if (params.coachId === params.athleteId) return { ok: true, scopes: [...SCOPES] };
  const rows = await pgQuery<LinkRow>(
    `select coach_uid, athlete_uid, status, scopes, athlete_consent_at, ended_at
       from public.coach_athlete_links where coach_uid = $1 and athlete_uid = $2`,
    [params.coachId, params.athleteId]
  );
  const row = rows[0];
  if (!row) return { ok: false, reason: "not_linked" };
  if (row.status !== "ACTIVE") return { ok: false, reason: row.status === "INVITED" ? "consent_missing" : "revoked" };
  if (!row.athlete_consent_at) return { ok: false, reason: "consent_missing" };
  const scopes = sanitizeScopes(row.scopes);
  if (!scopes.includes(params.scope)) return { ok: false, reason: "scope_denied" };
  return { ok: true, scopes };
}

/** Entitled coach invites an athlete. Grants nothing until the athlete consents. */
export async function inviteAthlete(coachId: string, athleteId: string): Promise<"INVITED" | "EXISTS"> {
  if (!persisted()) return "INVITED";
  const rows = await pgQuery<{ status: string }>(
    `insert into public.coach_athlete_links (coach_uid, athlete_uid, status)
     values ($1, $2, 'INVITED')
     on conflict (coach_uid, athlete_uid) do update
       set status = case when public.coach_athlete_links.status in ('ENDED', 'DECLINED') then 'INVITED'
                         else public.coach_athlete_links.status end,
           athlete_consent_at = case when public.coach_athlete_links.status in ('ENDED', 'DECLINED') then null
                                     else public.coach_athlete_links.athlete_consent_at end
     returning status`,
    [coachId, athleteId]
  );
  return rows[0]?.status === "INVITED" ? "INVITED" : "EXISTS";
}

/** Athlete consents (activates) with explicit scopes. Only the athlete can do this. */
export async function athleteConsent(athleteId: string, coachId: string, scopes: Scope[]): Promise<void> {
  if (!persisted()) {
    memoryUpsert({
      coachId,
      athleteId,
      scopes,
      active: true,
      revokedAt: null,
      athleteConsentAt: new Date().toISOString()
    });
    return;
  }
  await pgQuery(
    `insert into public.coach_athlete_links (coach_uid, athlete_uid, status, scopes, athlete_consent_at)
     values ($1, $2, 'ACTIVE', $3::text[], now())
     on conflict (coach_uid, athlete_uid) do update
       set status = 'ACTIVE', scopes = excluded.scopes, athlete_consent_at = now(), ended_at = null`,
    [coachId, athleteId, scopes]
  );
}

/** Either party ends the relationship; access stops immediately. */
export async function endRelationship(coachId: string, athleteId: string): Promise<void> {
  if (!persisted()) {
    memoryRevoke(coachId, athleteId);
    return;
  }
  await pgQuery(
    `update public.coach_athlete_links set status = 'ENDED' where coach_uid = $1 and athlete_uid = $2`,
    [coachId, athleteId]
  );
}
