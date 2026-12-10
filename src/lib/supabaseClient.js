import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

const isValidSupabaseUrl =
  /^https?:\/\/.+/i.test(supabaseUrl) && !supabaseUrl.includes('your-project-id');

const isValidSupabaseKey =
  (supabaseAnonKey.startsWith('sb_publishable_') || supabaseAnonKey.startsWith('eyJ')) &&
  !supabaseAnonKey.includes('PASTE_YOUR_COPIED_PUBLISHABLE_KEY_HERE') &&
  !supabaseAnonKey.includes('your-supabase-anon-key');

export const isSupabaseConfigured = Boolean(isValidSupabaseUrl && isValidSupabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 15,
        },
      },
    })
  : null;
