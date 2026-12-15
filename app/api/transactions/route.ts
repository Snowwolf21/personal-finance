import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';
import { TransactionCreate, parseBody } from '@/lib/server/schemas';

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

export async function POST(req: Request) {
  const userId = await getUserId();
  const parsed = await parseBody(req, TransactionCreate);
  if (parsed.error) return parsed.error;

  const { occurred_at, ...rest } = parsed.data;
  const { data, error } = await db
    .from('transactions')
    .insert({
      user_id: userId,
      ...rest,
      // Store midday UTC so the calendar date doesn't shift in any time zone
      occurred_at: `${occurred_at}T12:00:00Z`,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
