import { createClient } from '@supabase/supabase-js';

const FALLBACK_SUPABASE_URL = 'https://quhebwgpqudtpzyrpmkt.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_5Juy3Z1rST3J_2DHkpt8ag_xAXXyK4m';

const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

const supabaseUrl = (
  envUrl && !envUrl.includes('your-project-id') ? envUrl : FALLBACK_SUPABASE_URL
).trim();

const supabaseAnonKey = (
  envKey &&
  !envKey.includes('PASTE_YOUR_COPIED_PUBLISHABLE_KEY_HERE') &&
  !envKey.includes('your-supabase-anon-key')
    ? envKey
    : FALLBACK_SUPABASE_ANON_KEY
).trim();

const isValidSupabaseUrl = /^https?:\/\/.+/i.test(supabaseUrl);
const isValidSupabaseKey =
  supabaseAnonKey.startsWith('sb_publishable_') || supabaseAnonKey.startsWith('eyJ');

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
