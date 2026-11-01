import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { selectSupabaseConfig } from "../env/data-plane.mjs";

/** Server-only Supabase client (service_role). Never expose to the browser. */
export function createSupabaseAdminClient(
  env: Record<string, string | undefined> = process.env
): SupabaseClient | null {
  // APP_ENV=demo -> DEMO_SUPABASE_* only; never falls back to production keys.
  const { url, serviceRoleKey: key } = selectSupabaseConfig(env);
  if (!url || !key) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

export function isSupabasePersistenceConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  const sel = selectSupabaseConfig(env);
  const hasUrl = Boolean(sel.url);
  const anon = sel.anonKey ?? "";
  const service = sel.serviceRoleKey ?? "";
  const hasKeys =
    anon.length > 20 &&
    !anon.includes("PASTE") &&
    service.length > 20 &&
    !service.includes("PASTE");
  const hasDb = Boolean(env.DATABASE_URL?.trim());
  return hasUrl && (hasKeys || hasDb);
}
