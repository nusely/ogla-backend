import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

let supabaseClient = null;

if (supabaseUrl && supabaseAnonKey) {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        detectSessionInUrl: false
      }
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to initialize Supabase client:', error);
    supabaseClient = null;
  }
}

export const hasSupabase = Boolean(supabaseClient);
export { supabaseClient };

