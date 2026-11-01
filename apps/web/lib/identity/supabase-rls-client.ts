import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { selectSupabaseConfig } from "../env/data-plane.mjs";

/**
 * User-scoped Supabase client. The Firebase ID token is the access token.
 * Never uses service_role. RLS is the authorization layer.
 */
export function createSupabaseRlsClient(
  accessToken: string,
  env: Record<string, string | undefined> = process.env
): SupabaseClient | null {
  const { url, anonKey: key } = selectSupabaseConfig(env);
  if (!url || !key || !accessToken) return null;

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  });
}
