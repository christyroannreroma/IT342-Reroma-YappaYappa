import { createClient } from '@supabase/supabase-js';

// Hardcoded safe fallbacks to guarantee database connectivity even if Vite's .env loader experiences caching issues
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://uyjpxlxheqxbvfmayuey.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5anB4bHhoZXF4YnZmbWF5dWV5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwMDkxMDAsImV4cCI6MjA5MTU4NTEwMH0.-1o-mt0kVa8_LrF1ABenyL4pUImEKfg5oqxEyHAGBOk';

console.log("[supabaseClient] Initializing client with:", supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);