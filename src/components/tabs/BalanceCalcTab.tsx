import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Wand2,
  Building2,
  Wallet,
  ArrowRight,
  Calculator,
  ShieldAlert,
} from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR } from '../../utils/formatters';

export const BalanceCalcTab: React.FC = () => {
  const {
    register,
    calculations,
    setOpeningBalance,
    setBankDeposit,
    setManualSaleOverride,
    setClosingNotes,
    autoReconcileSale,
    setCurrentTab,
  } = useRegister();

  return (
    <div className="space-y-3 pb-6">
      {/* Header */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-sky-400"></span>
            Task 4: Balance Equation & Reconciliation
          </h2>
          <span className="text-[11px] text-sky-400 font-semibold bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
            Cash Audit
          </span>
        </div>
        <p className="text-xs text-slate-400">
          The master cashier formula: checks theoretical ledger cash against actual physical drawer cash.
        </p>
      </div>

      {/* VARIANCE STATUS HERO CARD */}
      <div
        className={`border-2 rounded-2xl p-4 shadow-xl transition ${
          calculations.variance === 0
            ? 'bg-gradient-to-br from-slate-800 to-emerald-950/60 border-emerald-500/50'
            : calculations.variance > 0
            ? 'bg-gradient-to-br from-slate-800 to-amber-950/60 border-amber-500/50'
            : 'bg-gradient-to-br from-slate-800 to-rose-950/60 border-rose-500/50'
        }`}
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-2">
            {calculations.variance === 0 ? (
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            ) : calculations.variance > 0 ? (
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                <AlertCircle className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="text-xs font-bold text-white">
                {calculations.variance === 0
                  ? 'PERFECT BALANCE'
                  : calculations.variance > 0
                  ? 'CASH EXCESS IN DRAWER'
                  : 'CASH SHORTAGE DETECTED'}
              </div>
              <div className="text-[11px] text-slate-300">
                {calculations.variance === 0
                  ? 'Physical notes match theoretical ledger down to Rs. 0'
                  : calculations.variance > 0
                  ? `Extra ${formatPKR(calculations.variance)} found in physical drawer`
                  : `Drawer is short by ${formatPKR(Math.abs(calculations.variance))}`}
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Variance</span>
            <span className={`text-base sm:text-lg font-black mono-num ${
              calculations.variance === 0
                ? 'text-emerald-400'
                : calculations.variance > 0
                ? 'text-amber-400'
                : 'text-rose-400'
            }`}>
              {calculations.variance === 0
                ? 'Rs. 0'
                : calculations.variance > 0
                ? `+${formatPKR(calculations.variance)}`
                : formatPKR(calculations.variance)}
            </span>
          </div>
        </div>

        {/* Action button to auto-reconcile */}
        {calculations.variance !== 0 && (
          <div className="mt-3 pt-3 border-t border-slate-700/60 flex items-center justify-between">
            <span className="text-[11px] text-slate-300">
              Synchronize Cash Sale with physical notes count?
            </span>
            <button
              onClick={autoReconcileSale}
              className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold text-xs px-2.5 py-1.5 rounded-lg flex items-center space-x-1 shadow-sm transition"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Auto-Reconcile Sale</span>
            </button>
          </div>
        )}
      </div>

      {/* ROZNAMCHA DIFFERENCE AMOUNT DISCREPANCY ALERT INDICATOR */}
      <div
        id="differenceAmountAlertCard"
        className={`border-2 rounded-2xl p-4 shadow-xl transition ${
          calculations.roznamcha.differenceAmount > 0
            ? 'bg-gradient-to-br from-red-950/90 via-rose-950/80 to-slate-900 border-red-500 ring-2 ring-red-500/30'
            : calculations.roznamcha.differenceAmount === 0
            ? 'bg-gradient-to-br from-slate-800 to-emerald-950/50 border-emerald-500/40'
            : 'bg-gradient-to-br from-slate-800 to-amber-950/50 border-amber-500/50'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-2.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                calculations.roznamcha.differenceAmount > 0
                  ? 'bg-red-500/25 text-red-400 border border-red-500/40 animate-pulse'
                  : calculations.roznamcha.differenceAmount === 0
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {calculations.roznamcha.differenceAmount > 0 ? (
                <ShieldAlert className="w-5 h-5" />
              ) : calculations.roznamcha.differenceAmount === 0 ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-extrabold uppercase tracking-wide text-white">
                  Difference Amount (Point 5 − Point 6 − Point 7)
                </span>
                {calculations.roznamcha.differenceAmount > 0 && (
                  <span className="text-[10px] bg-red-600 text-white font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm shadow-red-900/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                    DISCREPANCY ALERT
                  </span>
                )}
              </div>
              <p
                className={`text-[11px] mt-0.5 ${
                  calculations.roznamcha.differenceAmount > 0
                    ? 'text-red-200 font-medium'
                    : 'text-slate-300'
                }`}
              >
                {calculations.roznamcha.differenceAmount > 0
                  ? `Discrepancy detected: ${formatPKR(calculations.roznamcha.differenceAmount)} exceeds zero — review Khatay (6) & Notes (7)`
                  : calculations.roznamcha.differenceAmount === 0
                  ? 'Roznamcha register is balanced at Rs. 0'
                  : `Excess cash of ${formatPKR(Math.abs(calculations.roznamcha.differenceAmount))} above Point 5 & Khatay`}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <span
              className={`text-[10px] uppercase font-bold block ${
                calculations.roznamcha.differenceAmount > 0 ? 'text-red-300' : 'text-slate-400'
              }`}
            >
              Difference Amount
            </span>
            <span
              id="balanceCalcDifferenceValue"
              className={`text-xl sm:text-2xl font-black mono-num ${
                calculations.roznamcha.differenceAmount > 0
                  ? 'text-red-400'
                  : calculations.roznamcha.differenceAmount === 0
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }`}
            >
              {formatPKR(calculations.roznamcha.differenceAmount)}
            </span>
          </div>
        </div>

        {/* Mini Formula Strip + Link to Roznamcha */}
        <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex items-center justify-between flex-wrap gap-2 text-[11px]">
          <div className="text-slate-300 flex items-center gap-1.5 flex-wrap mono-num">
            <span>Pt 5: <strong>{formatPKR(calculations.roznamcha.point5AfterPayments)}</strong></span>
            <span className="text-slate-500">−</span>
            <span>Pt 6: <strong className="text-indigo-300">{formatPKR(calculations.roznamcha.point6KhatayTotal)}</strong></span>
            <span className="text-slate-500">−</span>
            <span>Pt 7: <strong className="text-emerald-300">{formatPKR(calculations.roznamcha.point7DenominationTotal)}</strong></span>
            <span className="text-slate-500">=</span>
            <strong
              className={
                calculations.roznamcha.differenceAmount > 0
                  ? 'text-red-400 underline decoration-red-500/60'
                  : calculations.roznamcha.differenceAmount === 0
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }
            >
              {formatPKR(calculations.roznamcha.differenceAmount)}
            </strong>
          </div>

          <button
            type="button"
            onClick={() => setCurrentTab('tab-roznamcha')}
            className={`text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition active:scale-95 ${
              calculations.roznamcha.differenceAmount > 0
                ? 'bg-red-600 hover:bg-red-500 text-white shadow'
                : 'bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/30'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Open Roznamcha Audit</span>
          </button>
        </div>
      </div>

      {/* MASTER EQUATION DETAILED STEPS */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3.5 space-y-2.5 shadow-md">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1">
          Daily Balance Equation Breakdown
        </h3>

        {/* Step 1: Opening Float */}
        <div className="flex justify-between items-center py-1.5 border-b border-slate-700/50">
          <div className="flex items-center space-x-2">
            <Wallet className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-xs font-medium text-slate-300">Opening Cash Float</span>
              <span className="text-[10px] text-slate-500 block">Drawer starting cash balance</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400">+</span>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={register.previousCashBalance || ''}
              placeholder="0"
              onChange={(e) => setOpeningBalance(parseFloat(e.target.value) || 0)}
              className="w-28 bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-md px-2 py-1 text-right text-xs font-bold text-white mono-num outline-none"
            />
          </div>
        </div>

        {/* Step 2: Cash Sale */}
        <div className="flex justify-between items-center py-1.5 border-b border-slate-700/50">
          <div>
            <span className="text-xs font-medium text-slate-300">Gross Cash Sale</span>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <span>{register.manualCashSaleOverride !== undefined ? 'Manual / POS Entered' : 'Mirroring notes count'}</span>
              {register.manualCashSaleOverride !== undefined && (
                <button
                  type="button"
                  onClick={() => setManualSaleOverride(undefined)}
                  className="text-sky-400 hover:underline"
                >
                  (Reset to auto)
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-emerald-400 font-bold">+</span>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={register.manualCashSaleOverride !== undefined ? register.manualCashSaleOverride : calculations.cashSaleAmount}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setManualSaleOverride(isNaN(val) ? 0 : val);
              }}
              className="w-28 bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-md px-2 py-1 text-right text-xs font-bold text-emerald-400 mono-num outline-none"
            />
          </div>
        </div>

        {/* Step 3: Customer Recoveries */}
        <div className="flex justify-between items-center py-1.5 border-b border-slate-700/50">
          <div>
            <span className="text-xs font-medium text-slate-300">Customer Credit Recoveries (IN)</span>
            <span className="text-[10px] text-slate-500 block">{register.partyEntries.filter(p => p.type === 'recovery_in').length} party receipts</span>
          </div>
          <div className="text-xs font-bold text-emerald-400 mono-num">
            +{formatPKR(calculations.partyRecoveryTotal)}
          </div>
        </div>

        {/* Step 4: Store Expenses */}
        <div className="flex justify-between items-center py-1.5 border-b border-slate-700/50">
          <div>
            <span className="text-xs font-medium text-slate-300">Store Operating Expenses (OUT)</span>
            <span className="text-[10px] text-slate-500 block">{register.expenses.length} vouchers recorded</span>
          </div>
          <div className="text-xs font-bold text-rose-400 mono-num">
            -{formatPKR(calculations.expensesTotal)}
          </div>
        </div>

        {/* Step 5: Supplier Payments */}
        <div className="flex justify-between items-center py-1.5 border-b border-slate-700/50">
          <div>
            <span className="text-xs font-medium text-slate-300">Supplier / Vendor Settlements (OUT)</span>
            <span className="text-[10px] text-slate-500 block">{register.partyEntries.filter(p => p.type === 'payment_out').length} supplier payments</span>
          </div>
          <div className="text-xs font-bold text-rose-400 mono-num">
            -{formatPKR(calculations.partyPaymentTotal)}
          </div>
        </div>

        {/* Step 6: Bank Deposit / Safe Drop */}
        <div className="flex justify-between items-center py-1.5 border-b border-slate-700/50">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-xs font-medium text-slate-300">Bank Deposit / Safe Drop (OUT)</span>
              <span className="text-[10px] text-slate-500 block">Cash deposited to bank or safe today</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-rose-400 font-bold">-</span>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={register.bankDeposit || ''}
              placeholder="0"
              onChange={(e) => setBankDeposit(parseFloat(e.target.value) || 0)}
              className="w-28 bg-slate-900 border border-slate-700 focus:border-rose-400 rounded-md px-2 py-1 text-right text-xs font-bold text-white mono-num outline-none"
            />
          </div>
        </div>

        {/* EQUALS: Theoretical Expected Cash */}
        <div className="flex justify-between items-center py-2 bg-slate-900/60 px-2 rounded-lg">
          <div>
            <span className="text-xs font-bold text-sky-400">(=) Expected Ledger Cash in Hand</span>
            <span className="text-[10px] text-slate-400 block">Theoretical drawer balance</span>
          </div>
          <div className="text-sm sm:text-base font-black text-sky-400 mono-num">
            {formatPKR(calculations.theoreticalCash)}
          </div>
        </div>

        {/* ACTUAL PHYSICAL CASH */}
        <div className="flex justify-between items-center py-2 bg-slate-900/60 px-2 rounded-lg">
          <div>
            <span className="text-xs font-bold text-emerald-400">Actual Physical Cash Counted</span>
            <span className="text-[10px] text-slate-400 block">From Task 2 notes count</span>
          </div>
          <div className="text-sm sm:text-base font-black text-emerald-400 mono-num">
            {formatPKR(calculations.physicalCash)}
          </div>
        </div>
      </div>

      {/* Cashier Closing Remarks */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 space-y-1.5 shadow-sm">
        <label className="text-xs font-bold text-slate-300 block">
          Cashier Closing Remarks / Handover Notes
        </label>
        <textarea
          rows={2}
          value={register.closingNotes || ''}
          onChange={(e) => setClosingNotes(e.target.value)}
          placeholder="e.g. All drawer cash reconciled. Bank deposit voucher handed to manager."
          className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400 resize-none"
        />
      </div>

      {/* Next step button */}
      <button
        onClick={() => setCurrentTab('tab-expenses')}
        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition"
      >
        <span>Proceed to Task 5: Store Expenses</span>
        <ArrowRight className="w-4 h-4 text-emerald-400" />
      </button>
    </div>
  );
};
