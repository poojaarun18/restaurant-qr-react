import { createClient } from '@supabase/supabase-js';

let cachedClient = null;
let warnedInvalidUrl = false;

export function isSupabaseConfigured() {
  const url = process.env.SUPABASE_URL?.trim() || '';
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.SUPABASE_ANON_KEY?.trim() ||
    '';

  if (!url || !key) return false;

  if (!/^https?:\/\/[a-z0-9.-]+/i.test(url) || url.includes('your-project-id')) {
    if (!warnedInvalidUrl) {
      warnedInvalidUrl = true;
      console.warn(
        `[Supabase] Invalid SUPABASE_URL ("${url}"). Falling back to local SQLite.`
      );
    }
    return false;
  }

  return true;
}

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      process.env.SUPABASE_ANON_KEY?.trim();
    cachedClient = createClient(process.env.SUPABASE_URL.trim(), key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return cachedClient;
}
