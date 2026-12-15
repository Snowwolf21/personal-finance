async function req(url: string, method = 'GET', body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.status === 204 ? null : res.json();
}
const cents = (n: number) => Math.round(n * 100);

export const api = {
  transactions: () => req('/api/transactions'),
  budgets: () => req('/api/budgets'),
  pots: () => req('/api/pots'),

  // amount is signed: positive = money in, negative = money out. date is YYYY-MM-DD.
  addTransaction: (t: { name: string; category: string; amount: number; date: string; recurring: boolean }) =>
    req('/api/transactions', 'POST', {
      name: t.name,
      category: t.category,
      amount_cents: cents(t.amount),
      occurred_at: t.date,
      recurring: t.recurring,
    }),

  addBudget: (b: any) => req('/api/budgets', 'POST', { category: b.category, maximum_cents: cents(b.maximum), theme: b.theme }),
  updateBudget: (id: string, u: any) => req(`/api/budgets/${id}`, 'PATCH', {
    ...(u.category && { category: u.category }),
    ...(u.maximum != null && { maximum_cents: cents(u.maximum) }),
    ...(u.theme && { theme: u.theme }),
  }),
  deleteBudget: (id: string) => req(`/api/budgets/${id}`, 'DELETE'),

  addPot: (p: any) => req('/api/pots', 'POST', { name: p.name, target_cents: cents(p.target), theme: p.theme }),
  updatePot: (id: string, u: any) => req(`/api/pots/${id}`, 'PATCH', {
    ...(u.name && { name: u.name }),
    ...(u.target != null && { target_cents: cents(u.target) }),
    ...(u.theme && { theme: u.theme }),
  }),
  deletePot: (id: string) => req(`/api/pots/${id}`, 'DELETE'),
  movePot: (id: string, amount: number) => req(`/api/pots/${id}/move`, 'POST', { amount_cents: cents(amount) }),
};