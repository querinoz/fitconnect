/**
 * FitConnect identity contract (canonical for Web, Android, iOS, AI/MCP).
 *
 *   Firebase Auth → Firebase UID → identity_profiles → ATHLETE (always)
 *                                                      └─ + COACH only while a coach-granting plan is live
 *   ADMIN is a server-assigned system role (user_roles.role = 'admin'), never chosen by a user.
 *
 * There is no Athlete-vs-Coach choice anywhere in sign-up, login or onboarding.
 * Capabilities are DERIVED on the server from entitlements; rows a client can write never grant Coach.
 */

/** Expandable product capabilities (not limited to athlete|coach forever). */
export type AppCapability =
  | "athlete"
  | "coach"
  | "club_admin"
  | "team_manager"
  | "specialist"
  | "organization_admin";

/** UX shell currently shown. Authorization still requires the matching capability. */
export type ActiveMode = "athlete" | "coach";

export type SubscriptionPlanId = "athlete" | "team" | "coach" | "free" | "unknown";

export type CapabilitySource = "legacy_role" | "plan" | "grant" | "demo";

export type UserCapabilities = {
  /** Ordered unique capabilities the account owns. */
  capabilities: AppCapability[];
  athlete: boolean;
  coach: boolean;
};

export type EntitlementSnapshot = {
  planId: SubscriptionPlanId;
  /** Capabilities granted by the current plan (may be a subset of owned). */
  planCapabilities: AppCapability[];
  status: "active" | "trialing" | "past_due" | "canceled" | "none" | "unknown";
  gracePeriodEndsAt: string | null;
  /** True while the plan is active, trialing, or past_due inside grace. */
  live: boolean;
};

export function isEntitlementLive(
  status: EntitlementSnapshot["status"],
  gracePeriodEndsAt?: string | null,
  now: number = Date.now()
): boolean {
  if (status === "active" || status === "trialing") return true;
  if (status === "past_due" && gracePeriodEndsAt) {
    const ends = Date.parse(gracePeriodEndsAt);
    return Number.isFinite(ends) && ends > now;
  }
  return false;
}

/**
 * Effective capabilities = athlete (always) + paid capabilities the LIVE plan grants.
 * `owned` rows (legacy/self-written) can never add a paid capability on their own:
 * a paid capability requires both a live plan and that plan granting it.
 * `serverGranted` = capabilities an operator granted through the service role (never client-writable).
 */
export function effectiveCapabilities(
  owned: AppCapability[],
  planCapabilities: AppCapability[],
  live: boolean,
  serverGranted: AppCapability[] = []
): AppCapability[] {
  const out = new Set<AppCapability>(["athlete"]);
  if (live) {
    for (const c of planCapabilities) out.add(c);
  }
  for (const c of serverGranted) {
    if (c !== "coach") out.add(c);
  }
  // `owned` is accepted for backward compatibility; it only ever contributes athlete.
  void owned;
  return Array.from(out);
}

/** Coach access is a paid capability: live plan AND the plan grants coach. */
export function coachEntitlementLive(entitlement: Pick<EntitlementSnapshot, "live" | "planCapabilities">): boolean {
  return entitlement.live && entitlement.planCapabilities.includes("coach");
}

/**
 * Coach lifecycle as seen by every client. Only states the billing system can actually produce
 * are emitted; `NOT_CONFIGURED` means billing is not set up in this environment (never a fake plan).
 */
export type CoachState =
  | "NOT_COACH"
  | "CHECKOUT_REQUIRED"
  | "PAYMENT_PENDING"
  | "COACH_ACTIVE"
  | "COACH_EXPIRED"
  | "COACH_CANCELLED"
  | "NOT_CONFIGURED";

export type CoachAccess = {
  state: CoachState;
  /** True only while a coach-granting plan is live (server truth). */
  entitled: boolean;
  planId: SubscriptionPlanId;
  billing: "CONFIGURED" | "NOT_CONFIGURED";
};

const COACH_PLANS = new Set<string>(["coach", "team"]);

export function coachAccessFrom(
  entitlement: EntitlementSnapshot,
  billingConfigured: boolean
): CoachAccess {
  const billing = billingConfigured ? "CONFIGURED" : "NOT_CONFIGURED";
  const coachPlan = COACH_PLANS.has(entitlement.planId);
  const entitled = coachEntitlementLive(entitlement);
  let state: CoachState;
  if (entitled) state = "COACH_ACTIVE";
  else if (coachPlan && entitlement.status === "past_due") state = "PAYMENT_PENDING";
  else if (coachPlan && entitlement.status === "canceled") state = "COACH_CANCELLED";
  else if (coachPlan && entitlement.status !== "none" && entitlement.status !== "unknown") state = "COACH_EXPIRED";
  else if (!billingConfigured) state = "NOT_CONFIGURED";
  else state = "NOT_COACH";
  return { state, entitled, planId: entitlement.planId, billing };
}

export type UnifiedIdentityMe = {
  uid: string;
  /** System role flag — server-assigned only. */
  admin?: boolean;
  /** Coach lifecycle; `entitled` is the only thing clients may gate Coach UI on. */
  coach?: CoachAccess;
  email: string | null;
  displayName: string | null;
  avatarUrl: string | null;
  /** Legacy single-role mirror — equals activeMode for app shells. */
  role: ActiveMode | "admin" | null;
  capabilities: AppCapability[];
  activeMode: ActiveMode | null;
  entitlements: EntitlementSnapshot;
  onboardingCompleted: boolean;
  onboardingStep: number;
};

/** Maps existing Stripe plan ids → capability grants. Every plan keeps athlete (base identity). */
export function capabilitiesFromPlan(planId: string | null | undefined): AppCapability[] {
  switch (planId) {
    case "coach":
      return ["athlete", "coach"];
    case "team":
      return ["athlete", "coach"];
    case "athlete":
      return ["athlete"];
    case "free":
    case null:
    case undefined:
    case "":
      return ["athlete"];
    default:
      return ["athlete"];
  }
}

export function resolveActiveMode(input: {
  capabilities: AppCapability[];
  preferred?: ActiveMode | null;
  /** @deprecated legacy single-role mirror; ignored for authorization. */
  legacyRole?: ActiveMode | "admin" | null;
}): ActiveMode {
  // Athlete is the base identity: every authenticated account can always be in athlete mode.
  if (input.preferred === "coach" && input.capabilities.includes("coach")) return "coach";
  return "athlete";
}

export function toUserCapabilities(list: AppCapability[]): UserCapabilities {
  const unique = Array.from(new Set(list));
  return {
    capabilities: unique,
    athlete: unique.includes("athlete"),
    coach: unique.includes("coach")
  };
}
