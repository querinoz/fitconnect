/**
 * Hard production guard for demo mode (Phase A item 6, 2026-10-24).
 * A production deployment must never be built with NEXT_PUBLIC_DEMO_MODE=true, because the flag is
 * inlined into client bundles and unlocks demo identity, permissive athlete/coach resolution,
 * skipped rate limits and dev routes (/api/trpc-playground).
 */
/** @param {Record<string, string | undefined>} [env] */
export function isProductionDeployEnv(env = process.env) {
  return (
    env.VERCEL_ENV === "production" ||
    env.NEXT_PUBLIC_VERCEL_ENV === "production" ||
    env.FITCONNECT_DEPLOY_ENV === "production"
  );
}

export function assertDemoModeOffForProductionBuild(env = process.env) {
  if (isProductionDeployEnv(env) && env.NEXT_PUBLIC_DEMO_MODE === "true") {
    throw new Error(
      "[fitconnect] NEXT_PUBLIC_DEMO_MODE=true is forbidden in a production deployment. Unset it for Production."
    );
  }
}

/** Central demo check for env-parameterised code: never true on a production deployment. */
/** @param {Record<string, string | undefined>} [env] */
export function isDemoFlagOn(env = process.env) {
  return !isProductionDeployEnv(env) && env.NEXT_PUBLIC_DEMO_MODE === "true";
}
