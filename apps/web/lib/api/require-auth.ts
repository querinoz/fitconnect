import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { ContextUser } from "@fitconnect/api-client";
import type { AppCapability } from "@fitconnect/types";
import { isDemoMode } from "@/lib/auth/supabase/client";
import { isFirebaseWebConfigured } from "@/lib/firebase/config";
import { verifyFirebaseIdToken } from "@/lib/auth/firebase-verify";
import { readAccessToken } from "@/lib/auth/read-access-token";
import { demoAccess, hasEntitlement, resolveAccess, type AccessContext } from "@/lib/identity/access";
import { DEMO_SESSION_COOKIE } from "@/lib/auth/demo-session";

export type AuthSuccess = {
  ok: true;
  user: ContextUser;
  supabaseUserId: string;
  accessToken: string | null;
  demo: boolean;
  capabilities: AppCapability[];
  activeMode: "athlete" | "coach" | null;
  /** Canonical identity/entitlement snapshot (athlete always; coach only with a live plan). */
  access: AccessContext;
};

export type AuthFailure = {
  ok: false;
  response: NextResponse;
};

export type AuthResult = AuthSuccess | AuthFailure;

function demoIdFromCookieHeader(header: string | null | undefined): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === DEMO_SESSION_COOKIE) return decodeURIComponent(v.join("="));
  }
  return null;
}

/**
 * Demo session id for server components, which call requireAuth() with no Request.
 * An explicit Request is authoritative: a missing cookie stays missing.
 * next/headers is only consulted when the caller did not pass a Request.
 */
async function readDemoSessionId(request?: Request): Promise<string | null> {
  if (request) return demoIdFromCookieHeader(request.headers.get("cookie"));
  try {
    const value = (await cookies()).get(DEMO_SESSION_COOKIE)?.value;
    if (!value) return null;
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/** Require a Firebase session unless demo mode is explicitly on. */
export async function requireAuth(request?: Request): Promise<AuthResult> {
  if (isDemoMode()) {
    const access = demoAccess(await readDemoSessionId(request));
    return {
      ok: true,
      user: {
        id: "demo-user",
        role: access.admin ? "admin" : access.activeMode,
        email: "demo@fitconnect.app"
      },
      supabaseUserId: "demo-user",
      accessToken: null,
      demo: true,
      capabilities: access.capabilities,
      activeMode: access.activeMode,
      access
    };
  }

  if (!isFirebaseWebConfigured()) {
    return {
      ok: false,
      response: NextResponse.json({ error: "auth_not_configured" }, { status: 503 })
    };
  }

  const accessToken = await readAccessToken(request);
  const claims = await verifyFirebaseIdToken(accessToken);
  if (!accessToken || !claims) {
    return {
      ok: false,
      response: NextResponse.json({ error: "unauthorized" }, { status: 401 })
    };
  }

  // Athlete is the base identity; coach = live coach plan; admin = server-assigned role.
  const access = await resolveAccess(claims.sub, accessToken);
  return {
    ok: true,
    user: {
      id: claims.sub,
      role: (access.admin ? "admin" : access.activeMode) as ContextUser["role"],
      email: claims.email
    },
    supabaseUserId: claims.sub,
    accessToken,
    demo: false,
    capabilities: access.capabilities,
    activeMode: access.activeMode,
    access
  };
}

export async function requireAthleteCapability(
  request: Request
): Promise<AuthSuccess | AuthFailure> {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth;
  if (auth.demo) return auth;
  if (auth.user.role === "admin") return auth;
  if (!auth.capabilities.includes("athlete")) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "forbidden", reason: "athlete_capability_required" },
        { status: 403 }
      )
    };
  }
  return auth;
}

export async function requireCoachCapability(
  request: Request
): Promise<AuthSuccess | AuthFailure> {
  const auth = await requireAuth(request);
  if (!auth.ok) return auth;
  if (auth.user.role === "admin") return auth;
  // Coach is a paid capability: a live coach plan, never a client-chosen role.
  if (!hasEntitlement(auth.access, "coach")) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "forbidden", reason: "coach_capability_required" },
        { status: 403 }
      )
    };
  }
  return auth;
}

/** Resolve athlete id — demo permissive; prod binds to authenticated subject (anti-IDOR). */
export async function requireAthleteId(
  request: Request,
  paramId?: string | null
): Promise<{ athleteId: string; accessToken: string | null } | AuthFailure> {
  const url = new URL(request.url);
  const fromParam = paramId ?? url.searchParams.get("athleteId");
  const auth = await requireAuth(request);
  if (!auth.ok) return auth;

  if (auth.demo) {
    return { athleteId: fromParam ?? "a-ines", accessToken: null };
  }

  if (auth.user.role === "admin" && fromParam) {
    return { athleteId: fromParam, accessToken: auth.accessToken };
  }

  if (!auth.capabilities.includes("athlete") && auth.user.role !== "admin") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "forbidden", reason: "athlete_capability_required" },
        { status: 403 }
      )
    };
  }

  if (fromParam && fromParam !== auth.user.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: "forbidden" }, { status: 403 })
    };
  }

  return { athleteId: auth.user.id, accessToken: auth.accessToken };
}

/** Resolve coach id — demo permissive; prod requires coach capability. */
export async function requireCoachId(
  request: Request,
  paramId?: string | null
): Promise<{ coachId: string; accessToken: string | null } | AuthFailure> {
  const url = new URL(request.url);
  const fromParam = paramId ?? url.searchParams.get("coachId");
  const auth = await requireAuth(request);
  if (!auth.ok) return auth;

  const hasCoach = hasEntitlement(auth.access, "coach") || auth.user.role === "admin";
  if (auth.demo && hasCoach) {
    return { coachId: fromParam ?? "t-002", accessToken: null };
  }
  if (!hasCoach) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "forbidden", reason: "coach_capability_required" },
        { status: 403 }
      )
    };
  }

  if (auth.user.role === "admin" && fromParam) {
    return { coachId: fromParam, accessToken: auth.accessToken };
  }

  if (fromParam && fromParam !== auth.user.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: "forbidden" }, { status: 403 })
    };
  }

  return { coachId: auth.user.id, accessToken: auth.accessToken };
}

/**
 * Coach may only access athletes on their roster (anti-IDOR).
 */
export async function requireCoachOwnsAthlete(
  request: Request,
  athleteId: string
): Promise<
  | { coachId: string; athleteId: string; accessToken: string | null }
  | AuthFailure
> {
  const resolved = await requireCoachId(request);
  if (isAuthFailure(resolved)) return resolved;

  if (!athleteId.trim()) {
    return {
      ok: false,
      response: NextResponse.json({ error: "athleteId_required" }, { status: 400 })
    };
  }

  const { coachOwnsAthlete } = await import("@/lib/db/repository");
  const owned = await coachOwnsAthlete(resolved.coachId, athleteId);
  if (!owned) {
    return {
      ok: false,
      response: NextResponse.json({ error: "forbidden" }, { status: 403 })
    };
  }

  return {
    coachId: resolved.coachId,
    athleteId,
    accessToken: resolved.accessToken
  };
}

export function isAuthFailure(
  result: { athleteId: string } | { coachId: string } | AuthFailure
): result is AuthFailure {
  return "ok" in result && result.ok === false;
}
