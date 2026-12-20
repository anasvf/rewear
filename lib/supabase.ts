import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
// null when env vars are missing: the site still runs with sample data (safe dev mode).
export const supabase = url && key ? createClient(url, key) : null;
