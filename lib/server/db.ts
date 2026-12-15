import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { supabaseServer } from './supabase';

export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

export class UnauthorizedError extends Error {}

// Returns the logged-in user's id, or throws if nobody is logged in
export async function getUserId(): Promise<string> {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new UnauthorizedError('Not logged in');
  return user.id;
}