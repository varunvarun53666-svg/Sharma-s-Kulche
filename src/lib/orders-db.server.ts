// Server-only clients for the owner's external ordering database (not Lovable Cloud).
// Lovable reserves SUPABASE_* names, so preview uses ORDERS_DB_*; Cloudflare may use SUPABASE_*.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function env(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  return undefined;
}

export function ordersDbConfig() {
  return {
    url: env("ORDERS_DB_URL", "SUPABASE_URL"),
    publishableKey: env("ORDERS_DB_PUBLISHABLE_KEY", "SUPABASE_PUBLISHABLE_KEY"),
    serviceRoleKey: env("ORDERS_DB_SERVICE_ROLE_KEY", "SUPABASE_SERVICE_ROLE_KEY"),
  };
}

/** Privileged client: bypasses RLS. Only use after server-side validation/authorization. */
export function ordersAdminClient(): SupabaseClient | null {
  const { url, serviceRoleKey } = ordersDbConfig();
  if (!url || !serviceRoleKey) return null;
  return createClient(url, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Public client limited by RLS, for public menu reads. */
export function ordersPublicClient(): SupabaseClient | null {
  const { url, publishableKey } = ordersDbConfig();
  if (!url || !publishableKey) return null;
  return createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
}
