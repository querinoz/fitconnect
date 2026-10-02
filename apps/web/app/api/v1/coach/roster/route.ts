import { NextResponse } from "next/server";
import { requireAuth, requireCoachCapability } from "@/lib/api/require-auth";
import {
  athleteConsent,
  coachCanAccessAthlete,
  endRelationship,
  inviteAthlete,
  listAuthorizedAthletes,
  sanitizeScopes,
  SCOPES,
  type Scope
} from "@/lib/coach/roster-repository";
import { hasEntitlement } from "@/lib/identity/access";

export async function GET(request: Request) {
  const auth = await requireCoachCapability(request);
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    athletes: await listAuthorizedAthletes(auth.user.id),
    note: "Cross-tenant access denied unless active link + athlete consent + scope."
  });
}

export async function POST(request: Request) {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;

  if (b.action === "check") {
    const coachGate = await requireCoachCapability(request);
    if (!coachGate.ok) return coachGate.response;
    const athleteId = typeof b.athleteId === "string" ? b.athleteId : "";
    const scope: Scope = SCOPES.includes(b.scope as Scope) ? (b.scope as Scope) : "training";
    const access = await coachCanAccessAthlete({
      coachId: coachGate.user.id,
      athleteId,
      scope
    });
    return NextResponse.json({ access }, { status: access.ok ? 200 : 403 });
  }

  /**
   * Athlete consents to a coach link — coach cannot unilaterally grant access.
   * Body: { action: "consent", coachId, scopes?, confirm: true }
   */
  if (b.action === "consent") {
    if (b.confirm !== true) {
      return NextResponse.json({ error: "confirmation_required" }, { status: 400 });
    }
    const coachId = typeof b.coachId === "string" ? b.coachId : "";
    if (!coachId) return NextResponse.json({ error: "coach_required" }, { status: 422 });
    if (coachId === auth.user.id) {
      return NextResponse.json({ error: "self_link_not_allowed" }, { status: 422 });
    }
    await athleteConsent(auth.user.id, coachId, sanitizeScopes(b.scopes));
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  /** Athlete or coach revokes the link */
  if (b.action === "revoke") {
    if (b.confirm !== true) {
      return NextResponse.json({ error: "confirmation_required" }, { status: 400 });
    }
    const otherId = typeof b.otherId === "string" ? b.otherId : "";
    if (!otherId) return NextResponse.json({ error: "other_required" }, { status: 422 });
    // A coach is still an athlete, so the caller states which side of the link they are on.
    // Default = athlete side (ending my coach). Coach side requires the live coach entitlement.
    const as = b.as === "coach" ? "coach" : "athlete";
    if (as === "coach") {
      if (!hasEntitlement(auth.access, "coach") && auth.user.role !== "admin") {
        return NextResponse.json({ error: "forbidden", reason: "coach_entitlement_required" }, { status: 403 });
      }
      await endRelationship(auth.user.id, otherId);
    } else {
      await endRelationship(otherId, auth.user.id);
    }
    return NextResponse.json({ ok: true });
  }

  /** Entitled coach invites an athlete (no access until the athlete consents). */
  if (b.action === "invite") {
    const coachGate = await requireCoachCapability(request);
    if (!coachGate.ok) return coachGate.response;
    const athleteId = typeof b.athleteId === "string" ? b.athleteId : "";
    if (!athleteId || athleteId === coachGate.user.id) {
      return NextResponse.json({ error: "athlete_required" }, { status: 422 });
    }
    const status = await inviteAthlete(coachGate.user.id, athleteId);
    return NextResponse.json({ ok: true, status }, { status: 201 });
  }

  // Unilateral coach "link" removed — use athlete consent
  if (b.action === "link") {
    return NextResponse.json(
      {
        error: "athlete_consent_required",
        message: "Coach cannot unilaterally link. Athlete must POST action=consent."
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ error: "unknown_action" }, { status: 400 });
}
