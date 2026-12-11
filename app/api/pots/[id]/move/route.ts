import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const userId = await getUserId();
  const { amount_cents } = await req.json();

  if (!Number.isInteger(amount_cents) || amount_cents === 0) {
    return NextResponse.json({ error: 'amount_cents must be a non-zero integer' }, { status: 400 });
  }

  const { data, error } = await db.rpc('pot_move', {
    p_user: userId, p_pot: id, p_delta: amount_cents,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
