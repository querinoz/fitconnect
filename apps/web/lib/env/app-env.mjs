/**
 * Server-side environment tier (FITCONNECT DEMO vs PRODUCTION isolation, Phase 3).
 * Source of truth: APP_ENV (or FITCONNECT_ENV) ∈ {production, demo, development}.
 * NEVER derive the data plane from NEXT_PUBLIC_* alone — those are client-inlined and spoofable at build.
 * Production fails closed: any DEMO seed/simulator/config present => throw on boot/build.
 */
export const APP_ENVS = /** @type {const} */ (["production", "demo", "development"]);

/** @param {Record<string, string | undefined>} [env] */
export function resolveAppEnv(env = process.env) {
  const raw = (env.APP_ENV || env.FITCONNECT_ENV || "").trim().toLowerCase();
  if (raw) {
    if (!APP_ENVS.includes(/** @type {any} */ (raw))) throw new Error(`[fitconnect] invalid APP_ENV "${raw}"`);
    return /** @type {"production"|"demo"|"development"} */ (raw);
  }
  // Unset: a Vercel production deploy is production; everything else is development.
  if (env.VERCEL_ENV === "production" || env.FITCONNECT_DEPLOY_ENV === "production") return "production";
  return "development";
}

/** Vars that only make sense in the DEMO tier. Their presence in production is a hard error. */
export const DEMO_ONLY_VARS = [
  "DEMO_SUPABASE_URL",
  "DEMO_SUPABASE_ANON_KEY",
  "DEMO_SUPABASE_SERVICE_ROLE_KEY",
  "DEMO_FIREBASE_PROJECT_ID",
  "DEMO_FIREBASE_SERVICE_ACCOUNT_JSON",
  "DEMO_SEED_ENABLED",
  "DEMO_SIMULATORS_ENABLED",
];

/** @param {Record<string, string | undefined>} [env] */
export function assertEnvIsolation(env = process.env) {
  const tier = resolveAppEnv(env);
  const prodDeploy = env.VERCEL_ENV === "production" || env.FITCONNECT_DEPLOY_ENV === "production";
  if (prodDeploy && tier !== "production") {
    if (!(tier === "demo" && isDedicatedDemoHosting(env))) {
      throw new Error(
        `[fitconnect] Vercel production deploy must run with APP_ENV=production (got ${tier}), ` +
          "unless it is a dedicated DEMO project (FITCONNECT_HOSTING_ROLE=demo or DEMO_ALLOW_VERCEL_PRODUCTION=1, " +
          "DEMO_SUPABASE_URL and FITCONNECT_PROD_SUPABASE_URL set and different)."
      );
    }
  }
  if (tier === "production") {
    const leaked = DEMO_ONLY_VARS.filter((k) => (env[k] ?? "").trim() !== "");
    if (env.NEXT_PUBLIC_DEMO_MODE === "true") leaked.push("NEXT_PUBLIC_DEMO_MODE");
    if ((env.FITCONNECT_HOSTING_ROLE ?? "").trim().toLowerCase() === "demo") leaked.push("FITCONNECT_HOSTING_ROLE");
    if (env.DEMO_ALLOW_VERCEL_PRODUCTION === "1") leaked.push("DEMO_ALLOW_VERCEL_PRODUCTION");
    if (leaked.length) {
      throw new Error(`[fitconnect] APP_ENV=production refuses DEMO config: ${leaked.join(", ")}`);
    }
  }
  if (tier === "demo") {
    const demoUrl = (env.DEMO_SUPABASE_URL || "").trim();
    if (!demoUrl) throw new Error("[fitconnect] APP_ENV=demo requires DEMO_SUPABASE_URL.");
    if (env.FITCONNECT_PROD_SUPABASE_URL && sameHost(demoUrl, env.FITCONNECT_PROD_SUPABASE_URL)) {
      throw new Error("[fitconnect] DEMO_SUPABASE_URL points at the production Supabase project.");
    }
    const pub = (env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
    if (pub && !sameHost(pub, demoUrl)) {
      throw new Error("[fitconnect] APP_ENV=demo: NEXT_PUBLIC_SUPABASE_URL must match DEMO_SUPABASE_URL (no tier mixing).");
    }
    const fbPub = (env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "").trim();
    const fbDemo = (env.DEMO_FIREBASE_PROJECT_ID || "").trim();
    const fbProd = (env.FITCONNECT_PROD_FIREBASE_PROJECT_ID || "").trim();
    if (fbDemo && fbProd && fbDemo === fbProd) {
      throw new Error("[fitconnect] DEMO_FIREBASE_PROJECT_ID is the production Firebase project.");
    }
    if (fbPub && fbDemo !== fbPub) {
      throw new Error("[fitconnect] APP_ENV=demo: NEXT_PUBLIC_FIREBASE_PROJECT_ID must equal DEMO_FIREBASE_PROJECT_ID.");
    }
  }
  return tier;
}

/** True only in the DEMO tier with seeds explicitly enabled. */
/** @param {Record<string, string | undefined>} [env] */
export function demoSeedsAllowed(env = process.env) {
  return resolveAppEnv(env) === "demo" && env.DEMO_SEED_ENABLED === "1";
}

/** Synthetic simulators (wearables, payments mock, AI tools) — never in production. */
/** @param {Record<string, string | undefined>} [env] */
export function demoSimulatorsAllowed(env = process.env) {
  const t = resolveAppEnv(env);
  return t !== "production" && env.DEMO_SIMULATORS_ENABLED === "1";
}

/** @param {string} a @param {string} b */
export function sameHost(a, b) {
  try {
    return new URL(a).host.toLowerCase() === new URL(b).host.toLowerCase();
  } catch {
    return a.trim().toLowerCase() === b.trim().toLowerCase();
  }
}

/**
 * A dedicated DEMO Vercel project may use its Production slot only when explicitly marked
 * AND both DEMO and PROD Supabase URLs are known and point at different hosts.
 * @param {Record<string, string | undefined>} [env]
 */
export function isDedicatedDemoHosting(env = process.env) {
  const marked =
    (env.FITCONNECT_HOSTING_ROLE ?? "").trim().toLowerCase() === "demo" || env.DEMO_ALLOW_VERCEL_PRODUCTION === "1";
  const demoUrl = (env.DEMO_SUPABASE_URL ?? "").trim();
  const prodUrl = (env.FITCONNECT_PROD_SUPABASE_URL ?? "").trim();
  return marked && Boolean(demoUrl) && Boolean(prodUrl) && !sameHost(demoUrl, prodUrl);
}