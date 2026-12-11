import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';

export async function GET() {
  const userId = await getUserId();
  const { data, error } = await db
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('occurred_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}