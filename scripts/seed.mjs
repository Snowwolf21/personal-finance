import { readFileSync } from "fs";
import { createClient } from "@supabase/supabase-js";

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);
const uid = process.env.SEED_USER_ID;
const data = JSON.parse(readFileSync("public/data.json", "utf8"));
const cents = (n) => Math.round(n * 100);

const tx = data.transactions.map((t) => ({
  user_id: uid,
  name: t.name,
  avatar: t.avatar,
  category: t.category,
  amount_cents: cents(t.amount),
  occurred_at: t.date,
  recurring: t.recurring,
}));
const budgets = data.budgets.map((b) => ({
  user_id: uid,
  category: b.category,
  maximum_cents: cents(b.maximum),
  theme: b.theme,
}));
const pots = data.pots.map((p) => ({
  user_id: uid,
  name: p.name,
  target_cents: cents(p.target),
  total_cents: cents(p.total),
  theme: p.theme,
}));

for (const [table, rows] of [
  ["transactions", tx],
  ["budgets", budgets],
  ["pots", pots],
]) {
  const { error } = await db.from(table).insert(rows);
  if (error) {
    console.error(table, error.message);
    process.exit(1);
  }
  console.log(`${table}: ${rows.length} rows`);
}
