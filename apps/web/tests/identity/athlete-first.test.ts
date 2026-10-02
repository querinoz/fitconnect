/**
 * Athlete-first identity contract (docs/architecture/IDENTITY_AND_ACCESS.md).
 *  - Negative: no Athlete-vs-Coach choice can reappear in sign-up / login / onboarding sources.
 *  - Entitlement: coach access comes only from a live coach plan; athlete is always present.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  capabilitiesFromPlan,
  coachAccessFrom,
  effectiveCapabilities,
  resolveActiveMode,
  type EntitlementSnapshot
} from "@fitconnect/types";
import { composeAccess, demoAccess, hasEntitlement } from "@/lib/identity/access";
import { canAssignAppRole, canGrantCapability } from "@/lib/identity/role-policy";

const WEB = path.resolve(__dirname, "../..");

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (/\.(tsx?|mdx?)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) out.push(p);
  }
  return out;
}

const FORBIDDEN: RegExp[] = [
  /choose your (operating mode|role|account type)/i,
  /select (your )?(role|account type)/i,
  /\bI am a…/,
  />\s*I am a\s*</,
  /athlete or coach\?/i,
  /continue as (athlete|coach)/i,
  /sign up as (a )?coach/i,
  /EliteAuthRoleToggle/,
  /role-select|RoleSelect\b/
];

describe("negative: no Athlete/Coach choice at sign-up, login or onboarding", () => {
  const files = [
    ...walk(path.join(WEB, "app")),
    ...walk(path.join(WEB, "components")),
    ...walk(path.join(WEB, "lib"))
  ];

  it("scans a meaningful number of sources", () => {
    expect(files.length).toBeGreaterThan(200);
  });

  for (const pattern of FORBIDDEN) {
    it(`no source matches ${pattern}`, () => {
      const hits = files
        .filter((f) => pattern.test(fs.readFileSync(f, "utf8")))
        .map((f) => path.relative(WEB, f));
      expect(hits).toEqual([]);
    });
  }

  it("the sign-up wizard has no role step", () => {
    const src = fs.readFileSync(path.join(WEB, "components/auth/signup-wizard.tsx"), "utf8");
    expect(src).toMatch(/const STEPS = \["Goals", "Experience", "AI profile", "Account"\]/);
    expect(src).not.toMatch(/setRole\(/);
  });

  it("the sign-in/sign-up shell never lets the user pick coach", () => {
    const src = fs.readFileSync(path.join(WEB, "components/auth-shell.tsx"), "utf8");
    expect(src).toMatch(/const signupRole = "athlete" as const/);
    expect(src).not.toMatch(/setSignupRole/);
  });
});

const NONE: EntitlementSnapshot = {
  planId: "athlete",
  planCapabilities: ["athlete"],
  status: "none",
  gracePeriodEndsAt: null,
  live: false
};
const COACH_LIVE: EntitlementSnapshot = {
  planId: "coach",
  planCapabilities: capabilitiesFromPlan("coach"),
  status: "active",
  gracePeriodEndsAt: null,
  live: true
};
const COACH_CANCELLED: EntitlementSnapshot = {
  ...COACH_LIVE,
  status: "canceled",
  live: false,
  planCapabilities: ["athlete"]
};

describe("auth matrix (server composition)", () => {
  const base = { uid: "u1", preferredMode: null, billingConfigured: true } as const;

  it("new signup → automatic athlete, no coach", () => {
    const a = composeAccess({ ...base, adminRole: false, entitlements: NONE });
    expect(a.athlete).toBe(true);
    expect(a.capabilities).toEqual(["athlete"]);
    expect(hasEntitlement(a, "coach")).toBe(false);
    expect(a.coach.state).toBe("NOT_COACH");
    expect(a.activeMode).toBe("athlete");
  });

  it("coach with an active subscription → athlete + coach", () => {
    const a = composeAccess({ ...base, adminRole: false, entitlements: COACH_LIVE, preferredMode: "coach" });
    expect([...a.capabilities].sort()).toEqual(["athlete", "coach"]);
    expect(hasEntitlement(a, "coach")).toBe(true);
    expect(a.coach.state).toBe("COACH_ACTIVE");
    expect(a.activeMode).toBe("coach");
  });

  it("coach after cancellation/expiry → athlete only, stale coach preference ignored", () => {
    const a = composeAccess({ ...base, adminRole: false, entitlements: COACH_CANCELLED, preferredMode: "coach" });
    expect(a.capabilities).toEqual(["athlete"]);
    expect(hasEntitlement(a, "coach")).toBe(false);
    expect(a.coach.state).toBe("COACH_CANCELLED");
    expect(a.activeMode).toBe("athlete");
  });

  it("past_due inside grace keeps coach; lapsed grace is PAYMENT_PENDING without access", () => {
    const future = new Date(Date.now() + 86_400_000).toISOString();
    const inGrace = coachAccessFrom({ ...COACH_LIVE, status: "past_due", gracePeriodEndsAt: future, live: true }, true);
    expect(inGrace.entitled).toBe(true);
    const lapsed = coachAccessFrom(
      { ...COACH_LIVE, status: "past_due", gracePeriodEndsAt: null, live: false, planCapabilities: ["athlete"] },
      true
    );
    expect(lapsed.entitled).toBe(false);
    expect(lapsed.state).toBe("PAYMENT_PENDING");
  });

  it("billing not configured → NOT_CONFIGURED, never a fake plan", () => {
    const a = composeAccess({ ...base, billingConfigured: false, adminRole: false, entitlements: NONE });
    expect(a.coach.state).toBe("NOT_CONFIGURED");
    expect(a.coach.billing).toBe("NOT_CONFIGURED");
    expect(hasEntitlement(a, "coach")).toBe(false);
  });

  it("admin is a system role: admin flag, still an athlete, coach only with a plan", () => {
    const a = composeAccess({ ...base, adminRole: true, entitlements: NONE });
    expect(hasEntitlement(a, "admin")).toBe(true);
    expect(hasEntitlement(a, "athlete")).toBe(true);
    expect(hasEntitlement(a, "coach")).toBe(false);
  });

  it("owned (client-written) coach rows never grant coach", () => {
    expect(effectiveCapabilities(["athlete", "coach"], ["athlete"], true)).toEqual(["athlete"]);
    expect(effectiveCapabilities(["coach"], ["athlete"], false)).toEqual(["athlete"]);
  });

  it("athlete-plan subscribers do not get coach", () => {
    const a = composeAccess({
      ...base,
      adminRole: false,
      entitlements: {
        planId: "athlete",
        planCapabilities: capabilitiesFromPlan("athlete"),
        status: "active",
        gracePeriodEndsAt: null,
        live: true
      }
    });
    expect(hasEntitlement(a, "coach")).toBe(false);
  });

  it("every plan keeps the athlete base identity", () => {
    for (const plan of ["athlete", "coach", "team", "free", null]) {
      expect(capabilitiesFromPlan(plan)).toContain("athlete");
    }
  });

  it("active mode cannot be coach without the capability", () => {
    expect(resolveActiveMode({ capabilities: ["athlete"], preferred: "coach" })).toBe("athlete");
  });

  it("clients can only (re)affirm athlete; coach/admin are never client-assignable", () => {
    expect(canAssignAppRole(null, "athlete")).toBe(true);
    expect(canAssignAppRole(null, "coach")).toBe(false);
    expect(canAssignAppRole(null, "admin")).toBe(false);
    expect(canGrantCapability(["athlete"], "coach")).toBe(false);
  });

  it("LOCAL_DEMO: only the labelled demo Coach persona carries a (demo) coach entitlement", () => {
    expect(hasEntitlement(demoAccess("athlete"), "coach")).toBe(false);
    expect(hasEntitlement(demoAccess(null), "coach")).toBe(false);
    const coach = demoAccess("coach");
    expect(hasEntitlement(coach, "coach")).toBe(true);
    expect(coach.source).toBe("demo");
    expect(coach.capabilities).toContain("athlete");
  });
});
