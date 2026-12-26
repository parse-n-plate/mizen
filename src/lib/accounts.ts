import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

/**
 * Accounts are opt-in. Without them, anyone can use Mizen right away and recipes,
 * favorites, and prep progress are saved in the visitor's browser.
 *
 * Self-hosted copies that want Supabase sign-in and cross-device sync set
 * NEXT_PUBLIC_MIZEN_ACCOUNTS=true alongside their Supabase keys.
 */
export const accountsEnabled =
  isSupabaseConfigured && process.env.NEXT_PUBLIC_MIZEN_ACCOUNTS === "true";
