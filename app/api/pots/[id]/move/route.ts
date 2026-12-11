import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';
import { PotMove, parseBody } from '@/lib/server/schemas';

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  const userId = await getUserId();
  const parsed = await parseBody(req, PotMove);
  if (parsed.error) return parsed.error;

  const { data, error } = await db.rpc('pot_move', {
    p_user: userId, p_pot: id, p_delta: parsed.data.amount_cents,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}