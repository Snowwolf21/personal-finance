import type { AppData, Budget, Pot } from './types';

const STORAGE_KEY = 'finance-app-data';

// Module-level in-memory cache to avoid repeated localStorage JSON parsing
let cachedData: AppData | null = null;

/**
 * Loads data: seeds from public/data.json on first run,
 * then reads/writes from localStorage & in-memory cache for fast CRUD operations.
 */
export async function loadData(): Promise<AppData> {
  if (cachedData) {
    return cachedData;
  }

  if (typeof window === 'undefined') {
    // Server-side: fetch from public directory
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL || ''}/data.json`
    );
    if (!res.ok) throw new Error('Failed to load data.json');
    return res.json();
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      cachedData = JSON.parse(stored) as AppData;
      return cachedData;
    } catch (error) {
      console.error('Error parsing finance app local storage data:', error);
      // corrupted storage — fall through to seed
    }
  }

  // First load: fetch seed data from public/
  const res = await fetch('/data.json');
  if (!res.ok) throw new Error('Failed to load data.json');
  const data: AppData = await res.json();
  cachedData = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

export function saveData(data: AppData): void {
  cachedData = data;
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ─── Budget CRUD ──────────────────────────────────────────────────────────────

export function addBudget(data: AppData, budget: Budget): AppData {
  const updated = { ...data, budgets: [...data.budgets, budget] };
  saveData(updated);
  return updated;
}

export function updateBudget(
  data: AppData,
  category: string,
  updates: Partial<Budget>
): AppData {
  const updated = {
    ...data,
    budgets: data.budgets.map((b) =>
      b.category === category ? { ...b, ...updates } : b
    ),
  };
  saveData(updated);
  return updated;
}

export function deleteBudget(data: AppData, category: string): AppData {
  const updated = {
    ...data,
    budgets: data.budgets.filter((b) => b.category !== category),
  };
  saveData(updated);
  return updated;
}

// ─── Pot CRUD ─────────────────────────────────────────────────────────────────

export function addPot(data: AppData, pot: Pot): AppData {
  const updated = { ...data, pots: [...data.pots, pot] };
  saveData(updated);
  return updated;
}

export function updatePot(
  data: AppData,
  name: string,
  updates: Partial<Pot>
): AppData {
  const updated = {
    ...data,
    pots: data.pots.map((p) => (p.name === name ? { ...p, ...updates } : p)),
  };
  saveData(updated);
  return updated;
}

export function deletePot(data: AppData, name: string): AppData {
  const updated = {
    ...data,
    pots: data.pots.filter((p) => p.name !== name),
  };
  saveData(updated);
  return updated;
}

export function depositToPot(
  data: AppData,
  name: string,
  amount: number
): AppData {
  return updatePot(data, name, {
    total:
      (data.pots.find((p) => p.name === name)?.total ?? 0) +
      Math.abs(amount),
  });
}

export function withdrawFromPot(
  data: AppData,
  name: string,
  amount: number
): AppData {
  const pot = data.pots.find((p) => p.name === name);
  if (!pot) return data;
  const newTotal = Math.max(0, pot.total - Math.abs(amount));
  return updatePot(data, name, { total: newTotal });
}

export function resetData(): void {
  cachedData = null;
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
