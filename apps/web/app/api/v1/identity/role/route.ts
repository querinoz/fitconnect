import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { canAssignAppRole, parseAppRole } from "@/lib/identity/role-policy";
import { assignIdentityRole, lookupIdentityRole } from "@/lib/identity/repository";
import { enforceRateLimit } from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  const limited = await enforceRateLimit(request, "identity");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  if (auth.demo) {
    return NextResponse.json({
      uid: auth.user.id,
      role: auth.user.role,
      capabilities: auth.capabilities,
      activeMode: auth.activeMode
    });
  }
  if (!auth.accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const role = await lookupIdentityRole(auth.user.id, auth.accessToken);
  return NextResponse.json({
    uid: auth.user.id,
    role,
    capabilities: auth.capabilities,
    activeMode: auth.activeMode
  });
}

/**
 * Legacy endpoint. Identity is athlete-first: the only role a client may (re)affirm is
 * "athlete". Coach is a paid capability activated through the Coach plan — requesting it here
 * returns 402 with the caller's coach lifecycle so old clients can route to the upgrade flow.
 */
export async function PUT(request: Request) {
  const limited = await enforceRateLimit(request, "identity");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;
  const body = (await request.json().catch(() => ({}))) as { role?: string };
  const next = parseAppRole(body.role);
  if (next === "coach") {
    return NextResponse.json(
      { error: "coach_requires_subscription", coach: auth.access.coach },
      { status: 402 }
    );
  }
  if (next !== "athlete" || !canAssignAppRole(null, next)) {
    return NextResponse.json({ error: "role_not_allowed" }, { status: 403 });
  }
  if (auth.demo) {
    return NextResponse.json({
      uid: auth.user.id,
      role: "athlete",
      capabilities: auth.access.capabilities,
      activeMode: "athlete"
    });
  }
  if (!auth.accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await assignIdentityRole(auth.user.id, auth.accessToken, "athlete");
  if (result.error) {
    return NextResponse.json({ error: result.error, role: result.role }, { status: result.status });
  }
  return NextResponse.json({
    uid: auth.user.id,
    role: "athlete",
    activeMode: "athlete",
    capabilities: auth.access.capabilities
  });
}
