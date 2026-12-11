import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';

export async function GET() {
  const userId = await getUserId();
  const { data, error } = await db.from('budgets').select('*').eq('user_id', userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const userId = await getUserId();
  const body = await req.json();
  const { data, error } = await db
    .from('budgets')
    .insert({
      user_id: userId,
      category: body.category,
      maximum_cents: body.maximum_cents,
      theme: body.theme,
    })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}