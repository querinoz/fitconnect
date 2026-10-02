import type { UserRole } from "@/lib/auth";

/** Athlete-first identity: the only client-assignable role is athlete (the base identity). */
const ASSIGNABLE: ReadonlySet<string> = new Set(["athlete"]);

/**
 * Re-affirming the athlete base identity. Coach is never client-assigned: it is derived on the
 * server from a live coach plan (see lib/identity/access.ts). Admin is server-assigned only.
 */
export function canAssignAppRole(
  current: UserRole | null | undefined,
  next: string
): next is Exclude<UserRole, "admin"> {
  if (!ASSIGNABLE.has(next)) return false;
  if (!current) return true;
  return current === next;
}

/** Only the athlete base capability is self-serve; paid capabilities come from the plan webhook. */
export function canGrantCapability(
  existing: ReadonlyArray<string>,
  next: string
): next is "athlete" {
  if (next !== "athlete") return false;
  return !existing.includes(next);
}

export function parseAppRole(value: unknown): UserRole | null {
  if (value === "athlete" || value === "coach" || value === "admin") return value;
  if (value === "ATHLETE") return "athlete";
  if (value === "COACH") return "coach";
  if (value === "ADMIN") return "admin";
  return null;
}
