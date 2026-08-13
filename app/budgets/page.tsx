'use client';

import { useEffect, useState} from 'react';
import Link from 'next/link';
import type { Budget } from '@/lib/types';
import { ALL_CATEGORIES } from '@/lib/types';
import {
  formatCurrency,
  getSpentForCategory,
  getLatestTransactionsForCategory,
} from '@/lib/utils';
import { THEME_COLORS } from '@/lib/types';
import TransactionItem from '@/components/TransactionItem';
import DonutChart from '@/components/ui/DonutChart';
import ProgressBar from '@/components/ui/ProgressBar';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import ColorPicker from '@/components/ui/ColorPicker';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useFinanceStore } from '@/store/useFinanceStore';

type ModalMode = 'add' | 'edit' | 'delete' | null;

const BUDGET_CATEGORIES = ALL_CATEGORIES.filter(
  (c) => c !== 'All Transactions' && c !== 'General'
);

export default function BudgetsPage() {
  const { data, loading, initData, addBudget, updateBudget, deleteBudget } =
    useFinanceStore();
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  
  // Form state
  const [formCategory, setFormCategory] = useState('Entertainment');
  const [formMaximum, setFormMaximum] = useState('');
  const [formTheme, setFormTheme] = useState(THEME_COLORS[0].value);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    initData();
  }, [initData]);

  if (loading || !data) return <LoadingSpinner />;

  const { budgets, transactions } = data;
  const usedColors = budgets.map((b) => b.theme);
  const usedCategories = budgets.map((b) => b.category);

  const donutSegments = budgets.map((b) => ({
    value: getSpentForCategory(transactions, b.category),
    color: b.theme,
    label: b.category,
  }));
  const totalSpent = donutSegments.reduce((s, seg) => s + seg.value, 0);
  const totalLimit = budgets.reduce((s, b) => s + b.maximum, 0);

  // Modal helpers ──────────────────

  function openAdd() {
    setFormCategory(
      BUDGET_CATEGORIES.find((c) => !usedCategories.includes(c)) ?? 'Entertainment'
    );
    setFormMaximum('');
    setFormTheme(
      THEME_COLORS.find((tc) => !usedColors.includes(tc.value))?.value ??
        THEME_COLORS[0].value
    );
    setErrors({});
    setSelectedBudget(null);
    setModalMode('add');
  }

  function openEdit(b: Budget) {
    setSelectedBudget(b);
    setFormCategory(b.category);
    setFormMaximum(String(b.maximum));
    setFormTheme(b.theme);
    setErrors({});
    setModalMode('edit');
  }

  function openDelete(b: Budget) {
    setSelectedBudget(b);
    setModalMode('delete');
  }

  function closeModal() {
    setModalMode(null);
    setSelectedBudget(null);
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!formMaximum || isNaN(Number(formMaximum)) || Number(formMaximum) <= 0)
      errs.maximum = 'Please enter a valid amount greater than 0.';
    if (
      modalMode === 'add' &&
      usedCategories.includes(formCategory as typeof usedCategories[number])
    )
      errs.category = 'A budget for this category already exists.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (!validate() || !data) return;
    const budget: Budget = {
      category: formCategory,
      maximum: Number(formMaximum),
      theme: formTheme,
    };
    if (modalMode === 'add') {
      addBudget(budget);
    } else if (modalMode === 'edit' && selectedBudget) {
      updateBudget(selectedBudget.category, budget);
    }
    closeModal();
  }

  function handleDelete() {
    if (!selectedBudget || !data) return;
    deleteBudget(selectedBudget.category);
    closeModal();
  }

  // Available categories for form
  const availableCategories =
    modalMode === 'edit'
      ? BUDGET_CATEGORIES
      : BUDGET_CATEGORIES.filter((c) => !usedCategories.includes(c));

  return (
    <div className="page-container flex flex-col gap-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Budgets</h1>
        <button id="add-budget-btn" type="button" className="btn btn-primary" onClick={openAdd}>
          + Add New Budget
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
        {/* ── Donut chart + legend ─────────────────────────────────────── */}
        <div className="sticky top-4 lg:top-8 z-10">
          <div className="card">
            <div className="flex justify-center">
              <DonutChart
                segments={donutSegments}
                size={220}
                strokeWidth={28}
                centerLabel={formatCurrency(totalSpent)}
                centerSublabel={`of ${formatCurrency(totalLimit)} limit`}
              />
            </div>
            <h2 className="text-m mt-6 mb-4">
              Spending Summary
            </h2>
            <div className="flex flex-col gap-2">
              {budgets.map((b) => {
                const spent = getSpentForCategory(transactions, b.category);
                return (
                  <div key={b.category} className="flex items-center justify-between py-4 border-b border-grey-100 first:border-t">
                    <div className="flex items-center gap-3">
                      <span className="color-dot" style={{ background: b.theme }} />
                      <span className="text-s text-grey-500">{b.category}</span>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="text-s text-bold">
                        {formatCurrency(spent)}
                      </span>
                      <span className="text-xs text-grey-500">
                        of {formatCurrency(b.maximum)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Budget cards ─────────────────────────────────────────────── */}
        <div className="relative z-20 flex flex-col gap-6">
          {budgets.length === 0 && (
            <div className="card empty-state">
              <p>No budgets yet. Add one to get started!</p>
            </div>
          )}
          {budgets.map((b) => {
            const spent = getSpentForCategory(transactions, b.category);
            const remaining = Math.max(0, b.maximum - spent);
            const percent = Math.min(100, (spent / b.maximum) * 100);
            const latestTxs = getLatestTransactionsForCategory(transactions, b.category, 3);
            return (
              <div key={b.category} className="card">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <span className="color-dot" style={{ background: b.theme, width: '1rem', height: '1rem' }} />
                    <h2 className="text-m">{b.category}</h2>
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      className="btn btn-tertiary text-grey-500 p-1 hover:text-grey-900"
                      aria-label={`Options for ${b.category} budget`}
                      onClick={(e) => {
                        e.stopPropagation();
                        const menu = (e.currentTarget as HTMLElement)
                          .nextElementSibling as HTMLElement | null;
                        if (menu) {
                          menu.style.display =
                            menu.style.display === 'block' ? 'none' : 'block';
                        }
                      }}
                    >
                      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
                      </svg>
                    </button>
                    <div className="hidden absolute right-0 top-8 bg-white border border-grey-100 rounded-xl shadow-lg min-w-40 z-10 p-2 gap-1">
                      <button
                        type="button"
                        className="btn w-full text-grey-900 rounded-md hover:underline "
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(b);
                        }}
                      >
                        Edit Budget
                      </button>
                      <button
                        type="button"
                        className="btn w-full text-red rounded-md hover:underline "
                        onClick={(e) => {
                          e.stopPropagation();
                          openDelete(b);
                        }}
                      >
                        Delete Budget
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress */}
                <p className="text-xs text-grey-500 pt-2 mb-2">
                  Maximum of {formatCurrency(b.maximum)}
                </p>
                <ProgressBar
                  value={percent}
                  color={b.theme}
                  label={`${b.category} budget progress`}
                />
                <div className="flex gap-6 mt-2">
                  <div>
                    <p className="text-xs text-grey-500">Spent</p>
                    <p className="text-s text-bold">{formatCurrency(spent)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-grey-500">Remaining</p>
                    <p className="text-s text-bold">{formatCurrency(remaining)}</p>
                  </div>
                </div>

                {/* Latest transactions */}
                <div className="bg-beige-100 rounded-xl ">
                  <div className="section-header">
                    <h3 className="text-s text-bold">Latest Spending</h3>
                    <Link href="/transactions" className="see-all-link text-xs">
                      See All
                      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                      </svg>
                    </Link>
                  </div>
                  {latestTxs.length === 0 ? (
                    <p className="text-xs text-grey-500">No transactions yet.</p>
                  ) : (
                    <div className="budget-txns">

                      {latestTxs.map((tx, i) => (
                        <TransactionItem key={i} transaction={tx} showCategory={false} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Add / Edit Modal ───────────────────────────────────────────── */}
      <Modal
        isOpen={modalMode === 'add' || modalMode === 'edit'}
        onClose={closeModal}
        title={modalMode === 'add' ? 'Add New Budget' : 'Edit Budget'}
        description={
          modalMode === 'add'
            ? 'Choose a category to set a spending budget. These categories can help you monitor spending.'
            : 'As your budgets change, feel free to update your spending limits.'
        }
      >
        <div className="flex flex-col gap-4">
          {/* Category */}
          <Select
            id="budget-category"
            label="Budget Category"
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value)}
            options={availableCategories.map((c) => ({ value: c, label: c }))}
            disabled={modalMode === 'edit'}
          />
          {errors.category && (
            <p className="form-error" role="alert">{errors.category}</p>
          )}

          {/* Maximum */}
          <Input
            id="budget-maximum"
            label="Maximum Spend"
            type="number"
            min="0"
            step="0.01"
            prefix="$"
            value={formMaximum}
            onChange={(e) => setFormMaximum(e.target.value)}
            error={errors.maximum}
            placeholder="e.g. 100.00"
          />

          {/* Theme */}
          <ColorPicker
            selected={formTheme}
            onChange={setFormTheme}
            usedColors={usedColors}
          />

          <div className="modal-actions">
            <button type="button" className="btn btn-primary btn-full" onClick={handleSave}>
              {modalMode === 'add' ? 'Add Budget' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Modal ───────────────────────────────────────────────── */}
      <Modal
        isOpen={modalMode === 'delete'}
        onClose={closeModal}
        title={`Delete '${selectedBudget?.category}'?`}
        description="Are you sure you want to delete this budget? This action cannot be reversed, and all the data inside it will be removed forever."
      >
        <div className="modal-actions">
          <button type="button" className="btn btn-destroy btn-full" onClick={handleDelete}>
            Yes, Confirm Deletion
          </button>
          <button type="button" className="btn btn-secondary btn-full" onClick={closeModal}>
            No, Go Back
          </button>
        </div>
      </Modal>
    </div>
  );
}
