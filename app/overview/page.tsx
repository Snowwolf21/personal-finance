'use client';

import { useEffect } from 'react';
import Link from 'next/link';

import {
  formatCurrency,
  getSpentForCategory,
  getLatestTransactionDate,
  getRecurringBills,
  isRecurringPaid,
  isDueSoon,
} from '@/lib/utils';
import TransactionItem from '@/components/TransactionItem';
import DonutChart from '@/components/ui/DonutChart';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useFinanceStore } from '@/store/useFinanceStore';

export default function OverviewPage() {
  const { data, loading, initData } = useFinanceStore();

  useEffect(() => {
    initData();
  }, [initData]);

  if (loading || !data) return <LoadingSpinner />;

  const { balance, transactions, budgets, pots } = data;

  // Latest 5 transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Pots total saved
  const potsTotalSaved = pots.reduce((sum, p) => sum + p.total, 0);

  // Budget donut chart
  const budgetSegments = budgets.map((b) => ({
    value: getSpentForCategory(transactions, b.category),
    color: b.theme,
    label: b.category,
  }));
  const totalSpent = budgetSegments.reduce((s, seg) => s + seg.value, 0);
  const totalLimit = budgets.reduce((s, b) => s + b.maximum, 0);

  // Recurring bills summary
  const latestDate = getLatestTransactionDate(transactions);
  const recurringBills = getRecurringBills(transactions);
  const paidBills = recurringBills.filter((b) => isRecurringPaid(b.date, latestDate));
  const dueSoonBills = recurringBills.filter(
    (b) => !isRecurringPaid(b.date, latestDate) && isDueSoon(b.date, latestDate)
  );
  const upcomingBills = recurringBills.filter(
    (b) => !isRecurringPaid(b.date, latestDate)
  );
  const paidTotal = paidBills.reduce((s, b) => s + Math.abs(b.amount), 0);
  const upcomingTotal = upcomingBills.reduce((s, b) => s + Math.abs(b.amount), 0);
  const dueSoonTotal = dueSoonBills.reduce((s, b) => s + Math.abs(b.amount), 0);

  return (
    <div className="w-full flex flex-col gap-6">
      <h1 className="page-title mb-0">Overview</h1>

      {/* ── Balance cards ─────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-label="Account summary">
        <div className="card-dark relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-white/80">Current Balance</p>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/20">
              Active
            </span>
          </div>
          <p className="text-base md:text-xl font-bold text-white">{formatCurrency(balance.current)}</p>
        </div>

        <div className="card relative overflow-hidden border-l-4 border-l-green">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-grey-500">Income</p>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-green/10 text-green">
              +4.8%
            </span>
          </div>
          <p className="text-base md:text-xl font-bold text-grey-900">{formatCurrency(balance.income)}</p>
        </div>

        <div className="card relative overflow-hidden border-l-4 border-l-red">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-grey-500">Expenses</p>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red/10 text-red">
              -1.2%
            </span>
          </div>
          <p className="text-base md:text-xl font-bold text-grey-900">{formatCurrency(balance.expenses)}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* ── Left column ──────────────────────────────────────────────── */}
        <div className="flex flex-col gap-6">
          {/* Pots */}
          <section className="card" aria-labelledby="pots-heading">
            <div className="section-header">
              <h2 id="pots-heading">Pots</h2>
              <Link href="/pots" className="see-all-link">
                See Details
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                </svg>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="bg-beige-100 rounded-xl flex flex-col justify-start p-3 h-28 min-w-52 max-w-52 gap-2">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="var(--green)" className="shrink-0">
                  <path d="M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-grey-500 mb-1">Total Saved</p>
                  <p className="text-xl font-bold text-grey-900">{formatCurrency(potsTotalSaved)}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {pots.slice(0, 4).map((pot) => (
                  <div key={pot.name} className="flex items-start gap-3">
                    <span
                      className="w-1 h-full min-h-10 rounded-sm shrink-0"
                      style={{ background: pot.theme }}
                    />
                    <div>
                      <p className="text-xs font-medium text-grey-500">{pot.name}</p>
                      <p className="text-sm font-bold text-grey-900">{formatCurrency(pot.total)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Transactions */}
          <section className="card" aria-labelledby="transactions-heading">
            <div className="section-header">
              <h2 id="transactions-heading">Transactions</h2>
              <Link href="/transactions" className="see-all-link">
                View All
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                </svg>
              </Link>
            </div>
            {recentTransactions.map((tx, i) => (
              <TransactionItem key={i} transaction={tx} />
            ))}
          </section>
        </div>

        {/* ── Right column ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-6">
          {/* Budgets */}
          <section className="card" aria-labelledby="budgets-heading">
            <div className="section-header">
              <h2 id="budgets-heading">Budgets</h2>
              <Link href="/budgets" className="see-all-link">
                See Details
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                </svg>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-6 items-center justify-items-center sm:justify-items-start">
              <DonutChart
                segments={budgetSegments}
                size={220}
                strokeWidth={26}
                centerLabel={formatCurrency(totalSpent)}
                centerSublabel={`of ${formatCurrency(totalLimit)} limit`}
              />
              <div className="grid grid-cols-2 gap-4 w-full">
                {budgets.map((b) => (
                  <div key={b.category} className="flex items-start gap-3">
                    <span
                      className="color-dot"
                      style={{ background: b.theme }}
                    />
                    <div>
                      <p className="text-xs text-grey-500">{b.category}</p>
                      <p className="text-s text-bold">
                        {formatCurrency(getSpentForCategory(transactions, b.category))}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Recurring bills */}
          <section className="card" aria-labelledby="bills-heading">
            <div className="section-header">
              <h2 id="bills-heading">Recurring Bills</h2>
              <Link href="/recurring-bills" className="see-all-link">
                See Details
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                </svg>
              </Link>
            </div>
            <div className="flex flex-col">
              <div className="flex items-center justify-between py-4">
                <span className="text-s text-grey-500">Paid Bills</span>
                <span className="text-s text-bold">{formatCurrency(paidTotal)}</span>
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between py-4">
                <span className="text-s text-grey-500">Total Upcoming</span>
                <span className="text-s text-bold">{formatCurrency(upcomingTotal)}</span>
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between py-4">
                <span className="text-s" style={{ color: 'var(--red)' }}>
                  Due Soon
                </span>
                <span className="text-s text-bold" style={{ color: 'var(--red)' }}>
                  {formatCurrency(dueSoonTotal)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
