'use client';

import { useEffect, useState } from 'react';
import type { Pot } from '@/lib/types';
import { THEME_COLORS } from '@/lib/types';
import { formatCurrency, getProgressPercent } from '@/lib/utils';
import ProgressBar from '@/components/ui/ProgressBar';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import ColorPicker from '@/components/ui/ColorPicker';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useFinanceStore } from '@/store/useFinanceStore';

type ModalMode = 'add' | 'edit' | 'delete' | 'deposit' | 'withdraw' | null;

export default function PotsPage() {
  const {
    data,
    loading,
    initData,
    addPot,
    updatePot,
    deletePot,
    depositToPot,
    withdrawFromPot,
  } = useFinanceStore();
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedPot, setSelectedPot] = useState<Pot | null>(null);

  // Pot form
  const [formName, setFormName] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formTheme, setFormTheme] = useState(THEME_COLORS[0].value);

  // Money form
  const [moneyAmount, setMoneyAmount] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    initData();
  }, [initData]);

  if (loading || !data) return <LoadingSpinner />;

  const { pots } = data;
  const usedColors = pots.map((p) => p.theme);

  // ── Modal helpers ──────────────────────────────────────────────────────────

  function openAdd() {
    setFormName('');
    setFormTarget('');
    setFormTheme(
      THEME_COLORS.find((tc) => !usedColors.includes(tc.value))?.value ??
        THEME_COLORS[0].value
    );
    setErrors({});
    setSelectedPot(null);
    setModalMode('add');
  }

  function openEdit(p: Pot) {
    setSelectedPot(p);
    setFormName(p.name);
    setFormTarget(String(p.target));
    setFormTheme(p.theme);
    setErrors({});
    setModalMode('edit');
  }

  function openDelete(p: Pot) {
    setSelectedPot(p);
    setModalMode('delete');
  }

  function openDeposit(p: Pot) {
    setSelectedPot(p);
    setMoneyAmount('');
    setErrors({});
    setModalMode('deposit');
  }

  function openWithdraw(p: Pot) {
    setSelectedPot(p);
    setMoneyAmount('');
    setErrors({});
    setModalMode('withdraw');
  }

  function closeModal() {
    setModalMode(null);
    setSelectedPot(null);
  }

  // ── Validation ────────────────────────────────────────────────────────────

  function validatePotForm() {
    const errs: Record<string, string> = {};
    if (!formName.trim()) errs.name = 'Pot name is required.';
    if (
      modalMode === 'add' &&
      pots.some((p) => p.name.toLowerCase() === formName.trim().toLowerCase())
    )
      errs.name = 'A pot with this name already exists.';
    if (!formTarget || isNaN(Number(formTarget)) || Number(formTarget) <= 0)
      errs.target = 'Please enter a valid target amount greater than 0.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateMoney(mode: 'deposit' | 'withdraw') {
    const errs: Record<string, string> = {};
    const amt = Number(moneyAmount);
    if (!moneyAmount || isNaN(amt) || amt <= 0)
      errs.amount = 'Please enter a valid amount greater than 0.';
    if (mode === 'deposit' && selectedPot) {
      const space = selectedPot.target - selectedPot.total;
      if (amt > space)
        errs.amount = `Amount exceeds available space (${formatCurrency(space)}).`;
    }
    if (mode === 'withdraw' && selectedPot) {
      if (amt > selectedPot.total)
        errs.amount = `Cannot withdraw more than saved (${formatCurrency(selectedPot.total)}).`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  function handleSavePot() {
    if (!validatePotForm() || !data) return;
    const pot: Pot = {
      name: formName.trim(),
      target: Number(formTarget),
      total: selectedPot?.total ?? 0,
      theme: formTheme,
    };
    if (modalMode === 'add') {
      addPot(pot);
    } else if (modalMode === 'edit' && selectedPot) {
      updatePot(selectedPot.name, pot);
    }
    closeModal();
  }

  function handleDeletePot() {
    if (!selectedPot || !data) return;
    deletePot(selectedPot.name);
    closeModal();
  }

  function handleDeposit() {
    if (!validateMoney('deposit') || !selectedPot || !data) return;
    depositToPot(selectedPot.name, Number(moneyAmount));
    closeModal();
  }

  function handleWithdraw() {
    if (!validateMoney('withdraw') || !selectedPot || !data) return;
    withdrawFromPot(selectedPot.name, Number(moneyAmount));
    closeModal();
  }

  // Projected value for money modal
  const potAfterDeposit = selectedPot
    ? Math.min(selectedPot.target, selectedPot.total + Number(moneyAmount || 0))
    : 0;
  const potAfterWithdraw = selectedPot
    ? Math.max(0, selectedPot.total - Number(moneyAmount || 0))
    : 0;

  return (
    <div className="page-container flex flex-col gap-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title" style={{ marginBottom: 0 }}>Pots</h1>
        <button id="add-pot-btn" className="btn btn-primary" onClick={openAdd}>
          + Add New Pot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pots.length === 0 && (
          <div className="card col-span-full justify-self-center flex flex-col items-center justify-center text-center p-14 w-full max-w-135 my-4">
            <p className="text-m text-bold">No pots created yet</p>
            <p className="text-s text-grey-500 mt-2">
              Create a pot to set savings targets and track your progress.
            </p>
            <button className="btn btn-primary mt-4" onClick={openAdd}>
              + Add New Pot
            </button>
          </div>
        )}
        {pots.map((pot) => {
          const percent = getProgressPercent(pot.total, pot.target);
          return (
            <div key={pot.name} className="card">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <span
                    className="color-dot"
                    style={{ background: pot.theme, width: '1rem', height: '1rem' }}
                  />
                  <h2 className="text-m">{pot.name}</h2>
                </div>
                <div className="relative">
                  <button
                    className="btn btn-tertiary text-grey-500 p-1 hover:text-grey-900"
                    aria-label={`Options for ${pot.name}`}
                    onClick={(e) => {
                      const menu = (e.currentTarget as HTMLElement)
                        .nextElementSibling as HTMLElement | null;
                      if (menu) menu.style.display =
                        menu.style.display === 'block' ? 'none' : 'block';
                    }}
                  >
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
                    </svg>
                  </button>
                  <div className="hidden absolute right-0 top-8 bg-white border border-grey-100 rounded-md shadow-md min-w-40 z-10 overflow-hidden">
                    <button className="btn text-grey-900 hover:underline transition-colors" onClick={() => openEdit(pot)}>Edit Pot</button>
                    <button className="btn text-red hover:underline transition-colors" onClick={() => openDelete(pot)}>Delete Pot</button>
                  </div>
                </div>
              </div>

              {/* Total saved */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-grey-500">Total Saved</span>
                <span className="text-xl text-bold">{formatCurrency(pot.total)}</span>
              </div>

              {/* Progress */}
              <div style={{ marginBottom: '0.5rem' }}>
                <ProgressBar
                  value={percent}
                  color={pot.theme}
                  label={`${pot.name} progress`}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <span
                  className="text-xs text-bold"
                  style={{ color: pot.theme }}
                >
                  {percent}%
                </span>
                <span className="text-xs text-grey-500">
                  Target of {formatCurrency(pot.target)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-row gap-3 mt-5">
                <button
                  id={`add-money-${pot.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="btn btn-secondary flex-1 text-xs px-2 py-2.5"
                  onClick={() => openDeposit(pot)}
                >
                  + Add Money
                </button>
                <button
                  id={`withdraw-${pot.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="btn btn-secondary flex-1 text-xs px-2 py-2.5"
                  onClick={() => openWithdraw(pot)}
                >
                  Withdraw
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Add / Edit Pot Modal ───────────────────────────────────────── */}
      <Modal
        isOpen={modalMode === 'add' || modalMode === 'edit'}
        onClose={closeModal}
        title={modalMode === 'add' ? 'Add New Pot' : `Edit '${selectedPot?.name}'`}
        description={
          modalMode === 'add'
            ? 'Create a pot to set savings targets. These can help you budget for specific things.'
            : 'If your saving targets change, feel free to update your pot.'
        }
      >
        <div className="flex flex-col gap-4">
          <Input
            id="pot-name"
            label="Pot Name"
            type="text"
            placeholder="e.g. Rainy Days"
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            error={errors.name}
            hint={`${30 - formName.length} characters remaining`}
            maxLength={30}
          />
          <Input
            id="pot-target"
            label="Target Amount"
            type="number"
            min="0"
            step="0.01"
            prefix="$"
            placeholder="e.g. 2000"
            value={formTarget}
            onChange={(e) => setFormTarget(e.target.value)}
            error={errors.target}
          />
          <ColorPicker
            selected={formTheme}
            onChange={setFormTheme}
            usedColors={usedColors}
          />
          <div className="modal-actions">
            <button className="btn btn-primary btn-full" onClick={handleSavePot}>
              {modalMode === 'add' ? 'Add Pot' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>

      {/* ── Delete Pot Modal ───────────────────────────────────────────── */}
      <Modal
        isOpen={modalMode === 'delete'}
        onClose={closeModal}
        title={`Delete '${selectedPot?.name}'?`}
        description="Are you sure you want to delete this pot? This action cannot be reversed, and all the data inside it will be removed forever."
      >
        <div className="modal-actions">
          <button className="btn btn-destroy btn-full" onClick={handleDeletePot}>
            Yes, Confirm Deletion
          </button>
          <button className="btn btn-secondary btn-full" onClick={closeModal}>
            No, Go Back
          </button>
        </div>
      </Modal>

      {/* ── Add Money Modal ────────────────────────────────────────────── */}
      <Modal
        isOpen={modalMode === 'deposit'}
        onClose={closeModal}
        title={`Add to '${selectedPot?.name}'`}
        description="Increase your savings. Add as much as you want, but don't exceed your target!"
      >
        {selectedPot && (
          <div className="flex flex-col gap-4">
            <div className="bg-beige-100 rounded-xl p-5 flex flex-col gap-3">
              <span className="text-xs text-grey-500">New Amount</span>
              <span className="text-xl text-bold">
                {formatCurrency(potAfterDeposit)}
              </span>
              <ProgressBar
                value={getProgressPercent(potAfterDeposit, selectedPot.target)}
                color={selectedPot.theme}
                label="Projected pot progress"
              />
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-xs text-bold" style={{ color: selectedPot.theme }}>
                  {getProgressPercent(potAfterDeposit, selectedPot.target)}%
                </span>
                <span className="text-xs text-grey-500">
                  Target of {formatCurrency(selectedPot.target)}
                </span>
              </div>
            </div>
            <Input
              id="deposit-amount"
              label="Amount to Add"
              type="number"
              min="0"
              step="0.01"
              prefix="$"
              placeholder="e.g. 50.00"
              value={moneyAmount}
              onChange={(e) => setMoneyAmount(e.target.value)}
              error={errors.amount}
            />
            <div className="modal-actions">
              <button className="btn btn-primary btn-full" onClick={handleDeposit}>
                Confirm Addition
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Withdraw Modal ─────────────────────────────────────────────── */}
      <Modal
        isOpen={modalMode === 'withdraw'}
        onClose={closeModal}
        title={`Withdraw from '${selectedPot?.name}'`}
        description="Withdraw from your pot to put money back in your wallet."
      >
        {selectedPot && (
          <div className="flex flex-col gap-4">
            <div className="bg-beige-100 rounded-xl p-5 flex flex-col gap-3">
              <span className="text-xs text-grey-500">New Amount</span>
              <span className="text-xl text-bold">
                {formatCurrency(potAfterWithdraw)}
              </span>
              <ProgressBar
                value={getProgressPercent(potAfterWithdraw, selectedPot.target)}
                color={selectedPot.theme}
                label="Projected pot progress"
              />
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-xs text-bold" style={{ color: selectedPot.theme }}>
                  {getProgressPercent(potAfterWithdraw, selectedPot.target)}%
                </span>
                <span className="text-xs text-grey-500">
                  Target of {formatCurrency(selectedPot.target)}
                </span>
              </div>
            </div>
            <Input
              id="withdraw-amount"
              label="Amount to Withdraw"
              type="number"
              min="0"
              step="0.01"
              prefix="$"
              placeholder="e.g. 50.00"
              value={moneyAmount}
              onChange={(e) => setMoneyAmount(e.target.value)}
              error={errors.amount}
            />
            <div className="modal-actions">
              <button className="btn btn-primary btn-full" onClick={handleWithdraw}>
                Confirm Withdrawal
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
