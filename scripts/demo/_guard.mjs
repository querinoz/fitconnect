// Refuse to run any DEMO seed unless APP_ENV=demo, DEMO_SUPABASE_URL is set, and it differs from production.
export function assertDemoSeedTarget(env = process.env) {
  const tier = (env.APP_ENV || env.FITCONNECT_ENV || "").toLowerCase();
  if (tier !== "demo") throw new Error(`refusing: APP_ENV must be "demo" (got "${tier || "unset"}")`);
  const demo = (env.DEMO_SUPABASE_URL || "").trim();
  if (!demo) throw new Error("refusing: DEMO_SUPABASE_URL is not set");
  const prod = (env.FITCONNECT_PROD_SUPABASE_URL || "").trim();
  if (!prod) throw new Error("refusing: set FITCONNECT_PROD_SUPABASE_URL so the guard can prove DEMO != production");
  const host = (u) => { try { return new URL(u).host.toLowerCase(); } catch { return u.toLowerCase(); } };
  if (host(demo) === host(prod)) throw new Error("refusing: DEMO_SUPABASE_URL matches production");
  for (const k of ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"]) {
    if (env[k] && host(env[k]) === host(prod)) throw new Error(`refusing: ${k} points at production in this shell; unset it`);
  }
  if (!env.DEMO_SUPABASE_SERVICE_ROLE_KEY) throw new Error("refusing: DEMO_SUPABASE_SERVICE_ROLE_KEY not set");
  return { url: demo, key: env.DEMO_SUPABASE_SERVICE_ROLE_KEY };
}
