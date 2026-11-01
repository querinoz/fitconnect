/**
 * Data-plane selection (FITCONNECT DEMO vs PRODUCTION). Server-side only.
 * APP_ENV=demo  -> DEMO_SUPABASE_* exclusively (no fallback to prod vars).
 * otherwise     -> NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY.
 * Never mixes tiers: a missing DEMO var yields null, not the production value.
 */
import { resolveAppEnv } from "./app-env.mjs";

/** @param {string | undefined} v */
function clean(v) {
  const t = (v ?? "").trim();
  return t && !t.includes("PASTE") ? t : null;
}

/** @param {Record<string, string | undefined>} [env] */
export function selectSupabaseConfig(env = process.env) {
  const tier = resolveAppEnv(env);
  if (tier === "demo") {
    return {
      tier,
      url: clean(env.DEMO_SUPABASE_URL),
      anonKey: clean(env.DEMO_SUPABASE_ANON_KEY),
      serviceRoleKey: clean(env.DEMO_SUPABASE_SERVICE_ROLE_KEY),
    };
  }
  return {
    tier,
    url: clean(env.NEXT_PUBLIC_SUPABASE_URL),
    anonKey: clean(env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    serviceRoleKey: clean(env.SUPABASE_SERVICE_ROLE_KEY),
  };
}

/** Expected Firebase project for server-side token audience checks. */
/** @param {Record<string, string | undefined>} [env] */
export function selectFirebaseProjectId(env = process.env) {
  const tier = resolveAppEnv(env);
  if (tier === "demo") return clean(env.DEMO_FIREBASE_PROJECT_ID);
  return clean(env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
}