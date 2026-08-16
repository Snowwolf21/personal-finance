import type { Transaction, SortOption } from './types';

// ─── Currency ─────────────────────────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));
}

export function formatCurrencySigned(amount: number): string {
  const formatted = formatCurrency(amount);
  return amount >= 0 ? `+${formatted}` : `-${formatted}`;
}

// ─── Dates ────────────────────────────────────────────────────────────────────

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

/** Returns a compact DD/MM/YYYY date string, e.g. "19/08/2024" */
export function formatShortDate(dateString: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString));
}

export function getDayOfMonth(dateString: string): number {
  return new Date(dateString).getDate();
}

/**
 * Returns true if this recurring transaction has been paid this month.
 * "Paid" = the transaction date's day-of-month has already passed in
 * the current month (relative to the latest transaction date in the app).
 */
export function isRecurringPaid(
  dateString: string,
  latestDate: string
): boolean {
  const latest = new Date(latestDate);
  const txDay = getDayOfMonth(dateString);
  const latestDay = latest.getDate();
  return txDay <= latestDay;
}

/**
 * Returns true if a recurring bill is due within 5 days of the latest date.
 */
export function isDueSoon(dateString: string, latestDate: string): boolean {
  const latest = new Date(latestDate);
  const txDay = getDayOfMonth(dateString);
  const latestDay = latest.getDate();
  // Due soon if it hasn't been paid yet but is within 5 days
  const daysUntilDue = txDay - latestDay;
  return daysUntilDue > 0 && daysUntilDue <= 5;
}

// ─── Category helpers ─────────────────────────────────────────────────────────

export function getCategoryColor(theme: string): string {
  return theme;
}

// ─── Sorting ──────────────────────────────────────────────────────────────────

export function sortTransactions(
  transactions: Transaction[],
  sort: SortOption
): Transaction[] {
  const copy = [...transactions];
  switch (sort) {
    case 'latest':
      return copy.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    case 'oldest':
      return copy.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    case 'a-z':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'z-a':
      return copy.sort((a, b) => b.name.localeCompare(a.name));
    case 'highest':
      return copy.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
    case 'lowest':
      return copy.sort((a, b) => Math.abs(a.amount) - Math.abs(b.amount));
    default:
      return copy;
  }
}

// ─── Budget helpers ───────────────────────────────────────────────────────────

export function getSpentForCategory(
  transactions: Transaction[],
  category: string
): number {
  return transactions
    .filter((t) => t.category === category && t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function getLatestTransactionsForCategory(
  transactions: Transaction[],
  category: string,
  limit = 3
): Transaction[] {
  return transactions
    .filter((t) => t.category === category)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit);
}

// ─── Recurring bills helpers ──────────────────────────────────────────────────

export function getRecurringBills(transactions: Transaction[]): Transaction[] {
  // Deduplicate recurring bills by name, keeping the most recent
  const seen = new Map<string, Transaction>();
  for (const t of transactions) {
    if (!t.recurring) continue;
    const existing = seen.get(t.name);
    if (!existing || new Date(t.date) > new Date(existing.date)) {
      seen.set(t.name, t);
    }
  }
  return Array.from(seen.values());
}

export function getLatestTransactionDate(transactions: Transaction[]): string {
  if (!transactions.length) return new Date().toISOString();
  return transactions.reduce((latest, t) =>
    new Date(t.date) > new Date(latest.date) ? t : latest
  ).date;
}

// ─── Avatar URL helper ────────────────────────────────────────────────────────

/**
 * Extract the filename from an avatar path like "./assets/images/avatars/emma-richardson.jpg"
 * and return a public URL path.
 */
export function getAvatarUrl(avatarPath: string): string {
  const filename = avatarPath.split('/').pop() ?? 'default.jpg';
  return `/avatars/${filename}`;
}

// ─── Pot / progress helpers ───────────────────────────────────────────────────

export function getProgressPercent(total: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((total / target) * 100));
}
