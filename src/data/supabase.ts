import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
let validSupabaseUrl = false;
if (supabaseUrl) {
  try {
    const url = new URL(supabaseUrl);
    validSupabaseUrl = url.protocol === 'https:' || url.hostname === 'localhost';
  } catch {
    validSupabaseUrl = false;
  }
}

export const supabaseConfigError = !supabaseUrl || !validSupabaseUrl
  ? 'VITE_SUPABASE_URL is missing or invalid. Add your Supabase project URL to the project .env file.'
  : !supabaseAnonKey
    ? 'VITE_SUPABASE_ANON_KEY is missing. Add your Supabase publishable/anon key to the project .env file.'
    : null;

export const supabase =
  validSupabaseUrl && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
