import { isDemoFlagOn } from "@/lib/env/demo-production-guard.mjs";
/** Production security mode: demo is never production. */
export function isProductionSecurityMode(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  if (env.VERCEL_ENV === "production" || env.NEXT_PUBLIC_VERCEL_ENV === "production") return true;
  return env.NODE_ENV === "production" && !isDemoFlagOn(env);
}

export function isInsecurePlaceholderSecret(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return /fitconnect-dev/i.test(trimmed);
}

export function requireConfiguredSecret(
  value: string | undefined,
  name: string
): string | { error: string; status: number } {
  if (isInsecurePlaceholderSecret(value)) {
    return { error: `${name}_missing`, status: 503 };
  }
  return value!.trim();
}
