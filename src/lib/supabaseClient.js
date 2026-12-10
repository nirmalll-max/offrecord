import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://quhebwgpqudtpzyrpmkt.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF1aGVid2dwcXVkdHB6eXJwbWt0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4OTA0MDAsImV4cCI6MjExMjQ2NjQwMH0.JWx5xcCrEsQ-2ZrbP0vWedT8F7clzR6XltI9XyJN-S8';

export const isSupabaseConfigured = true;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 15,
    },
  },
});
