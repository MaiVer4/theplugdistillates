import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

// Prefer Vite env vars, fall back to `utils/supabase/info` for backward compatibility
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? `https://${projectId}.supabase.co`;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? publicAnonKey;

if (!import.meta.env.VITE_SUPABASE_ANON_KEY && !publicAnonKey) {
  console.warn('Supabase anon key not found in env or info file. Set VITE_SUPABASE_ANON_KEY in .env to avoid committing credentials.');
}

// Create Supabase client for frontend
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// API base URL
export const API_URL = `${SUPABASE_URL}/functions/v1/make-server-a7154073`;

// Helper to make authenticated API calls
export async function authenticatedFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token || SUPABASE_ANON_KEY;

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });

  return response;
} 