'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import type { SortOption, CategoryFilter, Transaction } from '@/lib/types';
import { ALL_CATEGORIES, SORT_OPTIONS } from '@/lib/types';
import { sortTransactions, formatCurrency, formatDate, formatShortDate, getAvatarUrl } from '@/lib/utils';
import { AvatarImage } from '@/components/TransactionItem';
import Select from '@/components/ui/Select';
import SearchGuidance from '@/components/ui/SearchGuidance';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Table from '@/components/ui/Table';
import { useFinanceStore } from '@/store/useFinanceStore';
import { useUrlState } from '@/hooks/useUrlState';

const DEFAULT_PAGE_SIZE = 7;
const MOBILE_PAGE_SIZE = 10;

function TransactionsPageContent() {
  const { data, loading, initData } = useFinanceStore();
  const { getParam, setParam, setParams } = useUrlState();

  useEffect(() => {
    initData();
  }, [initData]);

  // Read view controls from URL Query State (Pattern 2)
  const search = getParam('search', '');
  const sort = getParam('sort', 'latest') as SortOption;
  const category = getParam('category', 'All Transactions') as CategoryFilter;
  const page = Number(getParam('page', '1'));

  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    const handleResize = () => {
      setPageSize(window.innerWidth < 768 ? MOBILE_PAGE_SIZE : DEFAULT_PAGE_SIZE);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filtered = useMemo(() => {
    if (!data) return [];
    let txs = data.transactions;
    if (search.trim()) {
      const q = search.toLowerCase();
      txs = txs.filter(
        (t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)
      );
    }
    if (category !== 'All Transactions') {
      txs = txs.filter((t) => t.category === category);
    }
    return sortTransactions(txs, sort);
  }, [data, search, sort, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  if (loading || !data) return <LoadingSpinner />;

  // Build visible page numbers
  const pageNumbers: (number | '…')[] = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    if (currentPage > 3) pageNumbers.push('…');
    for (
      let i = Math.max(2, currentPage - 1);
      i <= Math.min(totalPages - 1, currentPage + 1);
      i++
    ) {
      pageNumbers.push(i);
    }
    if (currentPage < totalPages - 1) pageNumbers.push('…');
    pageNumbers.push(totalPages);
  }

  return (
    <div className="w-full flex flex-col gap-6  ">
      <h1 className="page-title mb-0">Transactions</h1>

      <div className="card flex flex-col gap-4">
        {/* Controls */}
        <div className="relative w-full z-30 flex flex-col justify-end md:flex-row md:items-center gap-4">
          {/* Search updates URL */}
          <div className="w-full md:w-1/2 lg:w-1/3">
            <SearchGuidance
              id="tx-search"
              placeholder="Search transaction"
              value={search}
              onChange={(val) => {
                setParams({ search: val, page: '1' });
              }}
              popularSearches={[
                'Emma Richardson',
                'Savory Bites',
                'Dining Out',
                'Groceries',
                'General',
              ]}
              storageKey="recent_tx_searches"
              hintText="Filter transactions by recipient, sender, or category name."
              ariaLabel="Search transactions"
            />
          </div>

          <div className="flex flex-row justify-center gap-4 shrink-0">
            {/* Sort updates URL */}
            <Select
              id="tx-sort"
              label=""
              value={sort}
              onChange={(e) => {
                setParams({ sort: e.target.value, page: '1' });
              }}
              options={SORT_OPTIONS}
            />
            {/* Category filter updates URL */}
            <Select
              id="tx-category"
              label=""
              value={category}
              onChange={(e) => {
                setParams({ category: e.target.value, page: '1' });
              }}
              options={ALL_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
          </div>
        </div>

        {/* ── Reusable Table Component with Rounded Corners & Row Fractions ───── */}
        {/* ── Transactions Table ──────────────────────────────────────── */}
        {/*
         * gridTemplateColumns      → desktop layout (lg+, 1024px+): equal columns
         * tabletGridTemplateColumns → tablet layout (md, 768–1023px): recipient wider
         */}
        <Table<Transaction>
          gridTemplateColumns="1.5fr 1.5fr 1.5fr 1.5fr"
          tabletGridTemplateColumns="2fr 1.5fr 1.5fr 1.5fr"
          columns={[

            // ── Column 1: Recipient / Sender ─────────────────────────────
            // Shows avatar and name on all view port.
            // Date and amount are their own grid columns on every screen.
            // Category is the only column hidden on mobile (keeps 3 tracks).
            {
              key: 'recipient',
              header: (
                <>
                  <span className="md:hidden">Recipient</span>
                  <span className="hidden md:inline">Recipient / Sender</span>
                </>
              ),
              align: 'center',
              cell: (tx) => (
                <div className="flex items-center  gap-1 md:gap-4 w-full">
                  {/* Circular avatar (or coloured initials if image fails) */}
                  <AvatarImage src={getAvatarUrl(tx.avatar)} name={tx.name} />
                  <div className="min-w-0">
                    <p className="text-sm md:text-s font-medium md:font-semibold text-grey-900 truncate">{tx.name}</p>
                  </div>
                </div>
              ),
            },

            // ── Column 2: Category ───────────────────────────────────────
            // Hidden on mobile so the grid has exactly 3 tracks:
            // Recipient | Date | Amount.
            // Visible (flex) on tablet and desktop.
            {
              key: 'category',
              header: 'Category',
              align: 'center',
              className: 'hidden md:flex text-grey-500',
              cell: (tx) => <span>{tx.category}</span>,
            },

            // ── Column 3: Transaction Date ───────────────────────────────
            // Visible on ALL screens.
            // Mobile shows DD/MM/YYYY; tablet/desktop show the long format.
            {
              key: 'date',
              header: (
                <>
                  <span className="md:hidden">Date</span>
                  <span className="hidden md:inline">Transaction Date</span>
                </>
              ),
              align: 'right',
              className: 'flex text-grey-500',
              cell: (tx) => (
                <>
                  {/* Short format on mobile */}
                  <span className="md:hidden text-xs ">{formatShortDate(tx.date)}</span>
                  {/* Long format on tablet/desktop */}
                  <span className="hidden md:inline">{formatDate(tx.date)}</span>
                </>
              ),
            },

            // ── Column 4: Amount ─────────────────────────────────────────
            // Visible on ALL screens.
            // Green for incoming (+), dark grey for outgoing (-).
            {
              key: 'amount',
              header: 'Amount',
              align: 'center',
              className: 'flex',
              cell: (tx) => {
                const isPositive = tx.amount >= 0;
                return (
                  <span
                    className={`text-xs md:text-s font-bold ${
                      isPositive ? 'text-green' : 'text-grey-900'
                    }`}
                  >
                    {isPositive ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                );
              },
            },

          ]}
          data={paginated}
          keyExtractor={(tx, i) => `${tx.name}-${tx.date}-${i}`}
          emptyMessage="No transactions found."
          ariaLabel="Transaction list"
          currentPage={currentPage}
          totalPages={totalPages}
          pageNumbers={pageNumbers}
          onPageChange={(p) => setParam('page', String(p))}
        />
      </div>
    </div>
  );
}

export default function TransactionsPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <TransactionsPageContent />
    </Suspense>
  );
}
