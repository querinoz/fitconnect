import { isDemoFlagOn } from "@/lib/env/demo-production-guard.mjs";
import { isSupabasePersistenceConfigured } from "@/lib/db/supabase-admin";

/**
 * Vitest and an explicit memory backend use in-process stores.
 * LOCAL_DEMO without Supabase does too, so a demo session can post and book
 * without inventing seed rows. A configured Supabase project stays on Supabase.
 */
export function isMemoryPersistence(
  env: Record<string, string | undefined> = process.env
): boolean {
  if (env.PERSISTENCE_BACKEND === "supabase") return false;
  if (env.PERSISTENCE_BACKEND === "memory") return true;
  if (env.VITEST === "true") return true;
  if (isDemoFlagOn(env) && !isSupabasePersistenceConfigured(env)) return true;
  return false;
}

export function persistenceReady(
  env: Record<string, string | undefined> = process.env
): boolean {
  return isMemoryPersistence(env) || isSupabasePersistenceConfigured(env);
}
