import { createBrowserClient } from "@supabase/ssr";

// Talks to Supabase from the browser with the publishable key, so row-level
// security still decides what it can see. Used for live (Realtime) results.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
