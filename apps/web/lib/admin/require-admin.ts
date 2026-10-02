import { connection } from "next/server";
import { requireAuth } from "@/lib/api/require-auth";
import { hasEntitlement } from "@/lib/identity/access";

export type AdminGateResult = { ok: true; uid: string } | { ok: false; reason: "unauthenticated" | "forbidden" };

/**
 * Server-side ADMIN authorization for privileged server components and loaders.
 * Verifies the Firebase ID token (cookie/header) and requires the server-assigned admin role
 * (user_roles.role = 'admin'). Client stores, query params and cookie shape are never trusted.
 */
export async function checkAdminServer(): Promise<AdminGateResult> {
  await connection();
  const auth = await requireAuth();
  if (!auth.ok) return { ok: false, reason: "unauthenticated" };
  if (!hasEntitlement(auth.access, "admin")) return { ok: false, reason: "forbidden" };
  return { ok: true, uid: auth.user.id };
}

export class AdminForbiddenError extends Error {
  constructor(reason: string) {
    super(`admin_${reason}`);
    this.name = "AdminForbiddenError";
  }
}

/** For data loaders: never touch the privileged pool unless the caller is an admin. */
export async function assertAdminServer(): Promise<string> {
  const gate = await checkAdminServer();
  if (!gate.ok) throw new AdminForbiddenError(gate.reason);
  return gate.uid;
}
