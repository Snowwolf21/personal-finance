import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';
import { PotCreate, parseBody } from '@/lib/server/schemas';

export async function GET() {
  const userId = await getUserId();
  const { data, error } = await db.from('pots').select('*').eq('user_id', userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const userId = await getUserId();
  const parsed = await parseBody(req, PotCreate);
  if (parsed.error) return parsed.error;

  const { data, error } = await db
    .from('pots').insert({ user_id: userId, total_cents: 0, ...parsed.data })
    .select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}