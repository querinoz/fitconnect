import type {
  ActiveMode,
  AppCapability,
  CoachAccess,
  EntitlementSnapshot
} from "@fitconnect/types";
import { coachAccessFrom, effectiveCapabilities, resolveActiveMode } from "@fitconnect/types";
import { isStripeConfigured } from "@/lib/stripe/mode";
import { readPreferredActiveMode, resolveEntitlements } from "@/lib/identity/entitlements";
import { lookupIdentityRole } from "@/lib/identity/repository";

/**
 * Canonical Identity + Entitlement + Authorization resolver.
 *
 *   authenticated Firebase user → ATHLETE (always)
 *     + COACH  ⇔ a coach-granting plan is live in user_subscriptions (server-written by the Stripe webhook)
 *     + ADMIN  ⇔ user_roles.role = 'admin' (server-assigned; never client-writable, see RLS)
 *
 * Nothing a client can write (user_capabilities rows, user_roles 'coach', activeMode, local storage)
 * grants Coach. Every coach endpoint must go through `hasEntitlement(access, "coach")`.
 */
export type AccessContext = {
  uid: string;
  athlete: true;
  admin: boolean;
  capabilities: AppCapability[];
  activeMode: ActiveMode;
  entitlements: EntitlementSnapshot;
  coach: CoachAccess;
  source: "server" | "demo";
};

export type Entitlement = "athlete" | "coach" | "admin";

export function hasEntitlement(access: Pick<AccessContext, "admin" | "coach" | "athlete">, what: Entitlement): boolean {
  if (what === "athlete") return access.athlete === true;
  if (what === "admin") return access.admin;
  return access.coach.entitled;
}

export function billingConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return isStripeConfigured(env);
}

/** Pure composition — unit-tested; the async resolver only gathers inputs. */
export function composeAccess(input: {
  uid: string;
  adminRole: boolean;
  entitlements: EntitlementSnapshot;
  preferredMode: ActiveMode | null;
  billingConfigured: boolean;
  source?: AccessContext["source"];
}): AccessContext {
  const capabilities = effectiveCapabilities([], input.entitlements.planCapabilities, input.entitlements.live);
  const coach = coachAccessFrom(input.entitlements, input.billingConfigured);
  // An admin's coach access still follows the plan: admin is a system role, not a coach licence.
  const activeMode = resolveActiveMode({
    capabilities: coach.entitled ? capabilities : capabilities.filter((c) => c !== "coach"),
    preferred: input.preferredMode
  });
  return {
    uid: input.uid,
    athlete: true,
    admin: input.adminRole,
    capabilities: coach.entitled ? capabilities : capabilities.filter((c) => c !== "coach"),
    activeMode,
    entitlements: input.entitlements,
    coach,
    source: input.source ?? "server"
  };
}

/** Server truth for one authenticated uid. Three RLS-scoped reads; no client input trusted. */
export async function resolveAccess(uid: string, accessToken: string): Promise<AccessContext> {
  const [role, preferred, entitlements] = await Promise.all([
    lookupIdentityRole(uid, accessToken),
    readPreferredActiveMode(uid, accessToken),
    resolveEntitlements(uid, accessToken)
  ]);
  return composeAccess({
    uid,
    adminRole: role === "admin",
    entitlements,
    preferredMode: preferred,
    billingConfigured: billingConfigured()
  });
}

const DEMO_COACH_SESSION_IDS = new Set(["coach", "coach-demo"]);

/**
 * LOCAL_DEMO only (NEXT_PUBLIC_DEMO_MODE=true, never production). The demo Coach persona is an
 * Athlete holding a clearly-labelled demo coach entitlement; every other demo persona is Athlete-only.
 */
export function demoAccess(demoSessionId: string | null | undefined): AccessContext {
  const coachPersona = demoSessionId ? DEMO_COACH_SESSION_IDS.has(demoSessionId.trim()) : false;
  const entitlements: EntitlementSnapshot = coachPersona
    ? { planId: "coach", planCapabilities: ["athlete", "coach"], status: "active", gracePeriodEndsAt: null, live: true }
    : { planId: "athlete", planCapabilities: ["athlete"], status: "none", gracePeriodEndsAt: null, live: false };
  return composeAccess({
    uid: "demo-user",
    adminRole: demoSessionId?.trim() === "admin",
    entitlements,
    preferredMode: coachPersona ? "coach" : "athlete",
    billingConfigured: false,
    source: "demo"
  });
}
