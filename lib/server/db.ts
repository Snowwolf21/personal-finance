import 'server-only';
import { createClient } from '@supabase/supabase-js';

export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

// TEMPORARY: replaced with real login in step 10
export async function getUserId(): Promise<string> {
  return process.env.SEED_USER_ID!;
}