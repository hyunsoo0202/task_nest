import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True once both required env vars are present, i.e. the app can talk to Supabase. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * The API layer calls this instead of using `supabase` directly so a missing
 * configuration fails with a clear error rather than a confusing runtime
 * crash. In practice this never throws: the UI checks `isSupabaseConfigured`
 * before rendering anything that reaches the API layer.
 */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase가 설정되지 않았습니다. .env.local 파일에 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY를 설정한 뒤 개발 서버를 재시작하세요.',
    );
  }
  return supabase;
}
