import { createClient } from '@supabase/supabase-js';
import { logger } from './logger';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : 'https://unconfigured.supabase.invalid',
  isSupabaseConfigured ? supabaseAnonKey : 'unconfigured-anon-key',
  {
    auth: {
      persistSession: isSupabaseConfigured,
      autoRefreshToken: isSupabaseConfigured,
      detectSessionInUrl: isSupabaseConfigured,
    },
  }
);

if (!isSupabaseConfigured) {
  logger.debug('Supabase client not configured (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing); running in unconfigured preview mode.');
}
