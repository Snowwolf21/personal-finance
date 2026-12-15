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
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { useFinanceStore } from '@/store/useFinanceStore';
import { useUrlState } from '@/hooks/useUrlState';

const DEFAULT_PAGE_SIZE = 7;
const MOBILE_PAGE_SIZE = 10;

const TX_CATEGORIES = ALL_CATEGORIES.filter((c) => c !== 'All Transactions');

// Today's date in the user's time zone, as YYYY-MM-DD
const today = () => new Date().toLocaleDateString('en-CA');

type Direction = 'out' | 'in';

// Form for recording a new transaction, shown in a modal.
function AddTransactionModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const addTransaction = useFinanceStore((s) => s.addTransaction);
  const [direction, setDirection] = useState<Direction>('out');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('General');
  const [date, setDate] = useState(today);
  const [recurring, setRecurring] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  function reset() {
    setDirection('out');
    setName('');
    setAmount('');
    setCategory('General');
    setDate(today());
    setRecurring(false);
    setErrors({});
  }

  function close() {
    reset();
    onClose();
  }

  async function handleSave() {
    const errs: Record<string, string> = {};
    const value = Number(amount);
    if (!name.trim()) errs.name = 'Enter who the money went to or came from.';
    if (!amount || isNaN(value) || value <= 0) errs.amount = 'Enter an amount greater than 0.';
    else if (value > 1_000_000) errs.amount = 'Enter an amount up to $1,000,000.';
    if (!date) errs.date = 'Choose a date.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await addTransaction({
        name: name.trim(),
        category,
        amount: direction === 'in' ? value : -value,
        date,
        recurring,
      });
      close();
    } catch (e) {
      console.error(e);
      setErrors({ form: 'Couldn’t save the transaction. Check your connection and try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="Add Transaction"
      description="Record money you spent or received. It updates your balance, budgets and bills."
    >
      <div className="flex flex-col gap-4">
        <Select
          id="new-tx-direction"
          label="Type"
          value={direction}
          onChange={(e) => setDirection(e.target.value as Direction)}
          options={[
            { value: 'out', label: 'Money out (spending)' },
            { value: 'in', label: 'Money in (income)' },
          ]}
        />

        <Input
          id="new-tx-name"
          label={direction === 'in' ? 'Received from' : 'Paid to'}
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          placeholder={direction === 'in' ? 'e.g. Employer' : 'e.g. Fresh Harvest Market'}
        />

        <Input
          id="new-tx-amount"
          label="Amount"
          type="number"
          min="0"
          step="0.01"
          prefix="$"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={errors.amount}
          placeholder="e.g. 25.00"
        />

        <Select
          id="new-tx-category"
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={TX_CATEGORIES.map((c) => ({ value: c, label: c }))}
        />

        <Input
          id="new-tx-date"
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          error={errors.date}
        />

        <label htmlFor="new-tx-recurring" className="flex items-center gap-3 text-s text-grey-900 cursor-pointer">
          <input
            id="new-tx-recurring"
            type="checkbox"
            checked={recurring}
            onChange={(e) => setRecurring(e.target.checked)}
            className="h-4 w-4 accent-grey-900"
          />
          Repeats every month (shows in Recurring Bills)
        </label>

        {errors.form && <p className="form-error" role="alert">{errors.form}</p>}

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-primary btn-full"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Adding…' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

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
  const [addOpen, setAddOpen] = useState(false);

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
      <div className="flex items-center justify-between gap-4">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Transactions</h1>
        <button
          id="add-transaction-btn"
          type="button"
          className="btn btn-primary"
          onClick={() => setAddOpen(true)}
        >
          + Add Transaction
        </button>
      </div>

      <AddTransactionModal isOpen={addOpen} onClose={() => setAddOpen(false)} />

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
          emptyMessage={
            data.transactions.length === 0
              ? 'No transactions yet. Use “Add Transaction” to record your first one.'
              : 'No transactions match your search.'
          }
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
