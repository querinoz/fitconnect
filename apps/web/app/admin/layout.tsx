import { redirect } from "next/navigation";
import { AdminGate } from "./admin-gate";
import { checkAdminServer } from "@/lib/admin/require-admin";

/** Admin KPI pages query Postgres. Never SSG against a docker hostname like `base`. */
export const dynamic = "force-dynamic";

/**
 * Server-side ADMIN gate (verified Firebase token + server-assigned admin role).
 * The client AdminGate below is UX only; loaders in lib/admin re-check before any query.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const gate = await checkAdminServer();
  if (!gate.ok) {
    redirect(gate.reason === "unauthenticated" ? "/signin?next=/admin" : "/dashboard");
  }
  return <AdminGate>{children}</AdminGate>;
}
