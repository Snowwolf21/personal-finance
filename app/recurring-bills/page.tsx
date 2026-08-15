'use client';

import { useEffect, useMemo, Suspense } from 'react';
import Image from 'next/image';
import type { SortOption, Transaction } from '@/lib/types';
import { SORT_OPTIONS } from '@/lib/types';
import {
  formatCurrency,
  getRecurringBills,
  getLatestTransactionDate,
  isRecurringPaid,
  isDueSoon,
  getDayOfMonth,
  getAvatarUrl,
  sortTransactions,
} from '@/lib/utils';
import Select from '@/components/ui/Select';
import SearchGuidance from '@/components/ui/SearchGuidance';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Table, { Column } from '@/components/ui/Table';
import { useFinanceStore } from '@/store/useFinanceStore';
import { useUrlState } from '@/hooks/useUrlState';

function RecurringBillsContent() {
  const { data, loading, initData } = useFinanceStore();
  const { getParam, setParam } = useUrlState();

  useEffect(() => {
    initData();
  }, [initData]);

  const search = getParam('search', '');
  const sort = getParam('sort', 'latest') as SortOption;

  const bills = useMemo(() => {
    if (!data) return [];
    return getRecurringBills(data.transactions);
  }, [data]);

  const filtered = useMemo(() => {
    let result = [...bills];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((b) => b.name.toLowerCase().includes(q));
    }
    return sortTransactions(result, sort);
  }, [bills, search, sort]);

  const latestDate = useMemo(() => {
    if (!data) return new Date().toISOString();
    return getLatestTransactionDate(data.transactions);
  }, [data]);

  // Define Table Columns
  const columns = useMemo<Column<Transaction>[]>(() => [
    {
      key: 'billTitle',
      header: 'Bill Title',
      cell: (bill) => {
        const day = getDayOfMonth(bill.date);
        const suffix =
          day === 1 || day === 21 || day === 31
            ? 'st'
            : day === 2 || day === 22
            ? 'nd'
            : day === 3 || day === 23
            ? 'rd'
            : 'th';

        return (
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-grey-100">
              <Image
                src={getAvatarUrl(bill.avatar)}
                alt={bill.name}
                width={40}
                height={40}
                className="w-full h-full object-cover rounded-full block"
              />
            </div>
            <div className="min-w-0">
              <p className="text-s text-bold">{bill.name}</p>
              <p className="md:hidden text-xs text-grey-500 mt-0.5">
                Monthly on {day}{suffix}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'dueDate',
      header: 'Monthly Date',
      align: 'right',
      className: 'hidden md:flex items-center',
      headerClassName: 'hidden md:block',
      cell: (bill) => {
        const day = getDayOfMonth(bill.date);
        const suffix =
          day === 1 || day === 21 || day === 31
            ? 'st'
            : day === 2 || day === 22
            ? 'nd'
            : day === 3 || day === 23
            ? 'rd'
            : 'th';

        return (
          <p className="text-xs text-grey-500">
            Monthly on {day}{suffix}
          </p>
        );
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      cell: (bill) => {
        const paid = isRecurringPaid(bill.date, latestDate);
        const soon = !paid && isDueSoon(bill.date, latestDate);

        return (
          <div className="flex flex-col items-end gap-1 text-right shrink-0 pr-4">
            <p
              className="text-s text-bold"
              style={{ color: soon ? 'var(--red)' : 'var(--grey-900)' }}
            >
              {formatCurrency(bill.amount)}
            </p>
            {paid && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-green">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
                Paid
              </span>
            )}
            {soon && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-red">
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                </svg>
                Due Soon!
              </span>
            )}
          </div>
        );
      },
    },
  ], [latestDate]);

  if (loading || !data) return <LoadingSpinner />;

  const paidBills = bills.filter((b) => isRecurringPaid(b.date, latestDate));
  const dueSoonBills = bills.filter(
    (b) => !isRecurringPaid(b.date, latestDate) && isDueSoon(b.date, latestDate)
  );
  const upcomingBills = bills.filter(
    (b) => !isRecurringPaid(b.date, latestDate)
  );

  const paidTotal = paidBills.reduce((s, b) => s + Math.abs(b.amount), 0);
  const upcomingTotal = upcomingBills.reduce((s, b) => s + Math.abs(b.amount), 0);
  const dueSoonTotal = dueSoonBills.reduce((s, b) => s + Math.abs(b.amount), 0);
  const totalBillsAmount = bills.reduce((s, b) => s + Math.abs(b.amount), 0);

  return (
    <div className="w-full flex flex-col gap-6">
      <h1 className="page-title mb-0">Recurring Bills</h1>

      <div className="flex flex-col lg:flex-row gap-6 items-start justify-center">
        {/* ── Summary sidebar / top section on mobile ──────────────────── */}
        <div className="w-full lg:w-[320px] shrink-0 flex flex-col sm:grid sm:grid-cols-2 lg:flex lg:flex-col gap-5 lg:sticky lg:top-8">
          {/* Total bills card */}
          <div className="card-dark flex items-center gap-5">
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="rgba(255,255,255,0.5)">
              <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
            </svg>
            <div>
              <p className="text-xs text-white/70 mb-1.5">Total Bills</p>
              <p className="text-xl text-bold">{formatCurrency(totalBillsAmount)}</p>
            </div>
          </div>

          {/* Summary card */}
          <div className="card">
            <h2 className="text-m mb-8">Summary</h2>
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between py-3.5 pt-4">
                <span className="text-s text-grey-500">Paid Bills</span>
                <span className="text-s text-bold text-green">
                  {paidBills.length} ({formatCurrency(paidTotal)})
                </span>
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between py-3.5">
                <span className="text-s text-grey-500">Total Upcoming</span>
                <span className="text-s text-bold">
                  {upcomingBills.length} ({formatCurrency(upcomingTotal)})
                </span>
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between py-3.5 pb-0">
                <span className="text-s text-red">Due Soon</span>
                <span className="text-s text-bold text-red">
                  {dueSoonBills.length} ({formatCurrency(dueSoonTotal)})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Bills list card ───────────────────────────────────────── */}
        <div className="card flex-1 min-w-0 w-full">
          {/* Controls */}
          <div className="relative w-full z-30 flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
            <div className="w-full sm:w-1/2">
              <SearchGuidance
                id="bills-search"
                placeholder="Search bills"
                value={search}
                onChange={(val) => setParam('search', val)}
                popularSearches={[
                  'Spark Electric',
                  'Aqua Flow',
                  'Just Finance',
                  'Elevate Education',
                ]}
                storageKey="recent_bill_searches"
                hintText="Filter bills by service provider or subscription title."
                ariaLabel="Search recurring bills"
              />
            </div>
            <div className="flex flex-row gap-3 shrink-0">
              <Select
                id="bills-sort"
                label=""
                value={sort}
                onChange={(e) => setParam('sort', e.target.value)}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          {/* Reusable Table Component */}
          <Table<Transaction>
            columns={columns}
            data={filtered}
            keyExtractor={(bill, i) => `${bill.name}-${i}`}
            emptyMessage="No recurring bills found."
            ariaLabel="Recurring bills list"
            gridTemplateColumns="2fr 1fr 1fr"
          />
        </div>
      </div>
    </div>
  );
}

export default function RecurringBillsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <RecurringBillsContent />
    </Suspense>
  );
}
