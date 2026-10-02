import type { EntitlementSnapshot } from "@fitconnect/types";
import { composeAccess, type AccessContext } from "./access";

/**
 * Test fixture for the canonical AccessContext. `coach: true` means "holds a live coach plan"
 * (the only way to be a Coach) — never "role === coach".
 */
export function testAccess(
  opts: {
    uid?: string;
    coach?: boolean;
    admin?: boolean;
    status?: EntitlementSnapshot["status"];
    billingConfigured?: boolean;
  } = {}
): AccessContext {
  const coachPlan = opts.coach === true || (opts.status != null && opts.status !== "none");
  const status = opts.status ?? (opts.coach ? "active" : "none");
  const live = status === "active" || status === "trialing";
  const entitlements: EntitlementSnapshot = coachPlan
    ? { planId: "coach", planCapabilities: ["athlete", "coach"], status, gracePeriodEndsAt: null, live }
    : { planId: "athlete", planCapabilities: ["athlete"], status: "none", gracePeriodEndsAt: null, live: false };
  return composeAccess({
    uid: opts.uid ?? "u1",
    adminRole: opts.admin === true,
    entitlements,
    preferredMode: live && coachPlan ? "coach" : "athlete",
    billingConfigured: opts.billingConfigured ?? true
  });
}
