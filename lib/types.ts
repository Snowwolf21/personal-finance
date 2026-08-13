// TypeScript interfaces for the Personal Finance App

export interface Transaction {
  avatar: string;
  name: string;
  category: string;
  date: string;
  amount: number;
  recurring: boolean;
}

export interface Budget {
  category: string;
  maximum: number;
  theme: string;
}

export interface Pot {
  name: string;
  target: number;
  total: number;
  theme: string;
}

export interface Balance {
  current: number;
  income: number;
  expenses: number;
}

export interface AppData {
  balance: Balance;
  transactions: Transaction[];
  budgets: Budget[];
  pots: Pot[];
}

export type SortOption =
  | 'latest'
  | 'oldest'
  | 'a-z'
  | 'z-a'
  | 'highest'
  | 'lowest';

export type CategoryFilter =
  | 'All Transactions'
  | 'Entertainment'
  | 'Bills'
  | 'Groceries'
  | 'Dining Out'
  | 'Transportation'
  | 'Personal Care'
  | 'Education'
  | 'Shopping'
  | 'General';

export const ALL_CATEGORIES: CategoryFilter[] = [
  'All Transactions',
  'Entertainment',
  'Bills',
  'Groceries',
  'Dining Out',
  'Transportation',
  'Personal Care',
  'Education',
  'Shopping',
  'General',
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'latest', label: 'Latest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'a-z', label: 'A to Z' },
  { value: 'z-a', label: 'Z to A' },
  { value: 'highest', label: 'Highest' },
  { value: 'lowest', label: 'Lowest' },
];

export const THEME_COLORS = [
  { label: 'Green', value: '#277C78' },
  { label: 'Yellow', value: '#F2CDAC' },
  { label: 'Cyan', value: '#82C9D7' },
  { label: 'Navy', value: '#626070' },
  { label: 'Red', value: '#C94736' },
  { label: 'Purple', value: '#826CB0' },
  { label: 'Turquoise', value: '#597C7C' },
  { label: 'Brown', value: '#93674F' },
  { label: 'Magenta', value: '#934F6F' },
  { label: 'Blue', value: '#3F82B2' },
  { label: 'Navy Grey', value: '#97A0AC' },
  { label: 'Army Green', value: '#7F9161' },
  { label: 'Gold', value: '#CAB361' },
  { label: 'Orange', value: '#BE6C49' },
  { label: 'Beige', value: '#98908B' },
];
