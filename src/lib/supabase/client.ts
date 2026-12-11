import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

type BrowserClient = SupabaseClient<any, 'public', any>;

let browserClient: BrowserClient | undefined;

/**
 * Singleton browser client. Membuat client baru pada setiap render komponen
 * menyebabkan banyak instance GoTrue yang berebut auth lock dan memicu
 * peringatan/galat intermiten pada konsol; satu instance untuk seluruh
 * aplikasi browser menjaga sesi tetap stabil.
 */
export function createClient(): BrowserClient {
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    ) as BrowserClient;
  }
  return browserClient;
}
