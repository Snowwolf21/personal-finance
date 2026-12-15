import { z } from 'zod';

const categories = [
  'Entertainment', 'Bills', 'Groceries', 'Dining Out', 'Transportation',
  'Personal Care', 'Education', 'Shopping', 'General',
] as const;

const cents = z.number().int().positive().max(100_000_000); // up to $1,000,000
const theme = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'theme must be a hex colour');

export const BudgetCreate = z.object({
  category: z.enum(categories),
  maximum_cents: cents,
  theme,
});
export const BudgetUpdate = BudgetCreate.partial();

export const PotCreate = z.object({
  name: z.string().trim().min(1).max(30),
  target_cents: cents,
  theme,
});
export const PotUpdate = PotCreate.partial();

export const TransactionCreate = z.object({
  name: z.string().trim().min(1).max(40),
  category: z.enum(categories),
  // Positive = money in, negative = money out
  amount_cents: z
    .number()
    .int()
    .refine((n) => n !== 0, 'must not be zero')
    .refine((n) => Math.abs(n) <= 100_000_000, 'must be at most $1,000,000'),
  occurred_at: z.iso.date(), // YYYY-MM-DD
  recurring: z.boolean().default(false),
});

export const PotMove = z.object({
  amount_cents: z.number().int().refine((n) => n !== 0, 'must not be zero'),
});

// Reads the body and checks it. Returns data or a ready-made 400 response.
export async function parseBody<T extends z.ZodTypeAny>(req: Request, schema: T) {
  const json = await req.json().catch(() => null);
  const result = schema.safeParse(json);
  if (!result.success) {
    return { error: Response.json({ error: result.error.issues }, { status: 400 }) };
  }
  return { data: result.data as z.infer<T> };
}