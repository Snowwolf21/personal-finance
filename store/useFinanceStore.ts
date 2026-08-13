import { create } from 'zustand';
import type { AppData, Budget, Pot } from '@/lib/types';
import {
  loadData,
  addBudget as addBudgetApi,
  updateBudget as updateBudgetApi,
  deleteBudget as deleteBudgetApi,
  addPot as addPotApi,
  updatePot as updatePotApi,
  deletePot as deletePotApi,
  depositToPot as depositToPotApi,
  withdrawFromPot as withdrawFromPotApi,
} from '@/lib/data';

interface FinanceStore {
  data: AppData | null;
  loading: boolean;

  // Actions
  initData: () => Promise<void>;
  addBudget: (budget: Budget) => void;
  updateBudget: (category: string, updates: Partial<Budget>) => void;
  deleteBudget: (category: string) => void;
  addPot: (pot: Pot) => void;
  updatePot: (name: string, updates: Partial<Pot>) => void;
  deletePot: (name: string) => void;
  depositToPot: (name: string, amount: number) => void;
  withdrawFromPot: (name: string, amount: number) => void;
}

export const useFinanceStore = create<FinanceStore>((set, get) => ({
  data: null,
  loading: true,

  initData: async () => {
    if (get().data) {
      set({ loading: false });
      return;
    }
    try {
      const loaded = await loadData();
      set({ data: loaded, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addBudget: (budget) => {
    const { data } = get();
    if (!data) return;
    set({ data: addBudgetApi(data, budget) });
  },

  updateBudget: (category, updates) => {
    const { data } = get();
    if (!data) return;
    set({ data: updateBudgetApi(data, category, updates) });
  },

  deleteBudget: (category) => {
    const { data } = get();
    if (!data) return;
    set({ data: deleteBudgetApi(data, category) });
  },

  addPot: (pot) => {
    const { data } = get();
    if (!data) return;
    set({ data: addPotApi(data, pot) });
  },

  updatePot: (name, updates) => {
    const { data } = get();
    if (!data) return;
    set({ data: updatePotApi(data, name, updates) });
  },

  deletePot: (name) => {
    const { data } = get();
    if (!data) return;
    set({ data: deletePotApi(data, name) });
  },

  depositToPot: (name, amount) => {
    const { data } = get();
    if (!data) return;
    set({ data: depositToPotApi(data, name, amount) });
  },

  withdrawFromPot: (name, amount) => {
    const { data } = get();
    if (!data) return;
    set({ data: withdrawFromPotApi(data, name, amount) });
  },
}));
