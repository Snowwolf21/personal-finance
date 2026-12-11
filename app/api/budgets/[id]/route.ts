import { NextResponse } from 'next/server';
import { db, getUserId } from '@/lib/server/db';
import { BudgetUpdate, parseBody } from '@/lib/server/schemas';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const userId = await getUserId();
  const parsed = await parseBody(req, BudgetUpdate);
  if (parsed.error) return parsed.error;

  const { data, error } = await db
    .from('budgets').update(parsed.data)
    .eq('id', id).eq('user_id', userId)
    .select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const userId = await getUserId();
  const { error } = await db.from('budgets').delete().eq('id', id).eq('user_id', userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return new NextResponse(null, { status: 204 });
}