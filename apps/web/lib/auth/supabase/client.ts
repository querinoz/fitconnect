import { isDemoModeEnv } from "@/lib/auth/middleware-auth";
import { createBrowserClient } from "@supabase/ssr";

export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/** Fail-closed: demo only when explicitly enabled. */
export function isDemoMode(): boolean {
  // Hard prod guard: never demo on a production deployment, even if the flag leaks.
  if (process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_VERCEL_ENV === "production") return false;
  return isDemoModeEnv(process.env.NEXT_PUBLIC_DEMO_MODE);
}
