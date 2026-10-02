import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { hasEntitlement } from "@/lib/identity/access";
import { parseActiveMode, persistActiveMode } from "@/lib/identity/entitlements";
import { enforceRateLimit } from "@/lib/security/rate-limit";

/**
 * Persist UX activeMode. Never grants capabilities: athlete mode is always allowed;
 * coach mode only while the server-side coach entitlement (live coach plan) holds.
 */
export async function PUT(request: Request) {
  const limited = await enforceRateLimit(request, "identity");
  if (limited) return limited;
  const auth = await requireAuth(request);
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as { activeMode?: string; mode?: string };
  const mode = parseActiveMode(body.activeMode ?? body.mode);
  if (!mode) {
    return NextResponse.json({ error: "invalid_active_mode" }, { status: 400 });
  }

  if (mode === "coach" && !hasEntitlement(auth.access, "coach")) {
    return NextResponse.json(
      {
        error: "coach_entitlement_required",
        coach: auth.access.coach,
        capabilities: auth.access.capabilities
      },
      { status: 403 }
    );
  }

  if (auth.demo) {
    return NextResponse.json({
      uid: auth.user.id,
      activeMode: mode,
      capabilities: auth.access.capabilities,
      demo: true
    });
  }

  if (!auth.accessToken) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const result = await persistActiveMode(auth.user.id, auth.accessToken, mode);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    uid: auth.user.id,
    activeMode: mode,
    capabilities: auth.access.capabilities,
    role: mode
  });
}
