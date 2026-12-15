import { create } from 'zustand';
import type { AppData, Budget, Pot } from '@/lib/types';
import { api } from '@/lib/api';

interface FinanceStore {
  data: AppData | null;
  loading: boolean;
  initData: () => Promise<void>;
  // Throws on failure so the form can show the error
  addTransaction: (t: { name: string; category: string; amount: number; date: string; recurring: boolean }) => Promise<void>;
  addBudget: (budget: Budget) => void;
  updateBudget: (category: string, updates: Partial<Budget>) => void;
  deleteBudget: (category: string) => void;
  addPot: (pot: Pot) => void;
  updatePot: (name: string, updates: Partial<Pot>) => void;
  deletePot: (name: string) => void;
  depositToPot: (name: string, amount: number) => void;
  withdrawFromPot: (name: string, amount: number) => void;
}

// Finds a record's id by its name or category
function idOf(list: any[] | undefined, key: string, value: string): string {
  const item = list?.find((x) => x[key] === value);
  if (!item?.id) throw new Error(`No id for ${value}`);
  return item.id;
}

export const useFinanceStore = create<FinanceStore>((set, get) => {
  // Clears the store and loads fresh data from the server
  const reload = async () => {
    set({ data: null });
    await get().initData();
  };
  const potId = (name: string) => idOf(get().data?.pots, 'name', name);
  const budgetId = (category: string) => idOf(get().data?.budgets, 'category', category);

  return {
    data: null,
    loading: true,

    // Loads from your API instead of localStorage
    initData: async () => {
      if (get().data) { set({ loading: false }); return; }
      try {
        const [tx, budgets, pots]: any[] = await Promise.all([
          api.transactions(), api.budgets(), api.pots(),
        ]);

        // API uses cents and occurred_at; the UI expects dollars and date
        const all = tx.map((t: any) => ({
          ...t,
          amount: t.amount_cents / 100,
          date: t.occurred_at,
          avatar: t.avatar ?? '',
        }));

        // Opening balance counts toward the balance but is hidden from the list
        const current = all.reduce((s: number, t: any) => s + t.amount, 0);
        const transactions = all.filter((t: any) => t.name !== 'Opening balance');
        const income = transactions.filter((t: any) => t.amount > 0).reduce((s: number, t: any) => s + t.amount, 0);
        const expenses = transactions.filter((t: any) => t.amount < 0).reduce((s: number, t: any) => s - t.amount, 0);

        set({
          data: {
            balance: { current, income, expenses },
            transactions,
            budgets: budgets.map((b: any) => ({ ...b, maximum: b.maximum_cents / 100 })),
            pots: pots.map((p: any) => ({ ...p, target: p.target_cents / 100, total: p.total_cents / 100 })),
          },
          loading: false,
        });
      } catch (e) {
        console.error(e);
        set({ loading: false });
      }
    },

    // Every save: call the API, then reload from the server
    addTransaction: async (t) => { await api.addTransaction(t); await reload(); },
    addBudget: async (b) => { try { await api.addBudget(b); await reload(); } catch (e) { console.error(e); } },
    updateBudget: async (category, u) => { try { await api.updateBudget(budgetId(category), u); await reload(); } catch (e) { console.error(e); } },
    deleteBudget: async (category) => { try { await api.deleteBudget(budgetId(category)); await reload(); } catch (e) { console.error(e); } },

    addPot: async (p) => { try { await api.addPot(p); await reload(); } catch (e) { console.error(e); } },
    updatePot: async (name, u) => { try { await api.updatePot(potId(name), u); await reload(); } catch (e) { console.error(e); } },
    deletePot: async (name) => { try { await api.deletePot(potId(name)); await reload(); } catch (e) { console.error(e); } },
    depositToPot: async (name, amt) => { try { await api.movePot(potId(name), amt); await reload(); } catch (e) { console.error(e); } },
    withdrawFromPot: async (name, amt) => { try { await api.movePot(potId(name), -amt); await reload(); } catch (e) { console.error(e); } },
  };
});