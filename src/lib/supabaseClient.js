import { createClient } from '@supabase/supabase-js';

const FALLBACK_SUPABASE_URL = 'https://quhebwgpqudtpzyrpmkt.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF1aGVid2dwcXVkdHB6eXJwbWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTA0MDAsImV4cCI6MjExMjQ2NjQwMH0.JWx5xcCrEsQ-2ZrbP0vWedT8F7clzR6XltI9XyJN-S8';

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
