import React, { useState, useEffect } from 'react';
import {
  Calculator,
  Delete,
  RotateCcw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  PlusCircle,
  MinusCircle,
  Building2,
  DollarSign,
  History,
  X,
} from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR } from '../../utils/formatters';

interface HistoryTapeItem {
  id: string;
  expression: string;
  result: number;
  timestamp: string;
}

export const DashboardCalculator: React.FC = () => {
  const {
    register,
    setManualSaleOverride,
    setOpeningBalance,
    setBankDeposit,
    addExpense,
    addPartyEntry,
  } = useRegister();

  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('cashier_calc_open');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [display, setDisplay] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // History tape
  const [tape, setTape] = useState<HistoryTapeItem[]>(() => {
    try {
      const saved = localStorage.getItem('cashier_calc_tape');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showTape, setShowTape] = useState<boolean>(false);

  // Quick Action Dialog for Expense or Ledger
  const [actionModal, setActionModal] = useState<
    'expense' | 'recovery' | 'payment' | null
  >(null);
  const [actionTitle, setActionTitle] = useState<string>('');
  const [actionParty, setActionParty] = useState<string>('');
  const [actionVoucher, setActionVoucher] = useState<string>('');

  useEffect(() => {
    try {
      localStorage.setItem('cashier_calc_open', JSON.stringify(isOpen));
    } catch {
      // ignore
    }
  }, [isOpen]);

  useEffect(() => {
    try {
      localStorage.setItem('cashier_calc_tape', JSON.stringify(tape.slice(0, 20)));
    } catch {
      // ignore
    }
  }, [tape]);

  const showToast = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 2500);
  };

  const currentNumericValue = (): number => {
    try {
      const num = parseFloat(display.replace(/,/g, ''));
      return isNaN(num) ? 0 : num;
    } catch {
      return 0;
    }
  };

  const handleDigit = (digit: string) => {
    setDisplay((prev) => {
      if (prev === '0' || prev === 'Error') {
        return digit === '00' ? '0' : digit;
      }
      // Max 12 digits
      if (prev.length > 12) return prev;
      return prev + digit;
    });
  };

  const handleDot = () => {
    setDisplay((prev) => {
      if (prev.includes('.')) return prev;
      return prev + '.';
    });
  };

  const handleBackspace = () => {
    setDisplay((prev) => {
      if (prev.length <= 1 || prev === 'Error') return '0';
      return prev.slice(0, -1);
    });
  };

  const handleClear = () => {
    setDisplay('0');
  };

  const handleAllClear = () => {
    setDisplay('0');
    setExpression('');
  };

  const handleOperator = (op: string) => {
    const cleanCurrent = display.replace(/,/g, '');
    if (expression && !expression.endsWith('=')) {
      // If there's an ongoing expression, evaluate it first
      evaluateExpression(`${expression} ${cleanCurrent}`, op);
    } else {
      setExpression(`${cleanCurrent} ${op}`);
      setDisplay('0');
    }
  };

  const evaluateExpression = (fullExpr: string, nextOp?: string) => {
    try {
      // Replace symbols for safe standard evaluation
      const sanitized = fullExpr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/[^0-9+\-*/.% ]/g, '');

      // Evaluate safely
      // eslint-disable-next-line no-new-func
      const resultVal = Function(`'use strict'; return (${sanitized})`)();

      if (typeof resultVal === 'number' && !isNaN(resultVal) && isFinite(resultVal)) {
        const rounded = Math.round(resultVal * 100) / 100;
        setDisplay(String(rounded));

        // Add to tape
        const newTapeItem: HistoryTapeItem = {
          id: `tape_${Date.now()}`,
          expression: fullExpr,
          result: rounded,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        };
        setTape((prev) => [newTapeItem, ...prev.slice(0, 19)]);

        if (nextOp) {
          setExpression(`${rounded} ${nextOp}`);
          setDisplay('0');
        } else {
          setExpression(`${fullExpr} =`);
        }
      } else {
        setDisplay('Error');
        setExpression('');
      }
    } catch {
      setDisplay('Error');
      setExpression('');
    }
  };

  const handleEquals = () => {
    if (!expression || expression.endsWith('=')) return;
    const cleanCurrent = display.replace(/,/g, '');
    evaluateExpression(`${expression} ${cleanCurrent}`);
  };

  const handlePercent = () => {
    const val = currentNumericValue();
    const percentVal = val / 100;
    setDisplay(String(percentVal));
  };

  const handleCopy = async () => {
    const val = currentNumericValue();
    try {
      await navigator.clipboard.writeText(String(val));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast(`Copied ${formatPKR(val)} to clipboard!`);
    } catch {
      // fallback
      showToast(`PKR ${val.toLocaleString()}`);
    }
  };

  // Quick Application to Register
  const handleApplyToSale = () => {
    const val = currentNumericValue();
    if (val <= 0) {
      showToast('Please enter an amount greater than 0.');
      return;
    }
    setManualSaleOverride(val);
    showToast(`Cash Sales updated to ${formatPKR(val)}`);
  };

  const handleApplyToOpening = () => {
    const val = currentNumericValue();
    setOpeningBalance(val);
    showToast(`Opening Float set to ${formatPKR(val)}`);
  };

  const handleApplyToDeposit = () => {
    const val = currentNumericValue();
    if (val <= 0) {
      showToast('Please enter a bank deposit amount.');
      return;
    }
    setBankDeposit(val);
    showToast(`Bank Deposit set to ${formatPKR(val)}`);
  };

  const handleConfirmActionModal = (e: React.FormEvent) => {
    e.preventDefault();
    const val = currentNumericValue();
    if (val <= 0) return;

    if (actionModal === 'expense') {
      addExpense({
        title: actionTitle.trim() || 'Store Expense Voucher',
        amount: val,
        category: 'miscellaneous',
        voucherNumber: actionVoucher.trim() || undefined,
        paidTo: actionParty.trim() || undefined,
      });
      showToast(`Added expense of ${formatPKR(val)}`);
    } else if (actionModal === 'recovery') {
      addPartyEntry({
        partyName: actionParty.trim() || 'Customer Credit Recovery',
        type: 'recovery_in',
        amount: val,
        billNumber: actionVoucher.trim() || undefined,
        notes: actionTitle.trim() || 'Calculator quick entry',
      });
      showToast(`Added customer recovery of ${formatPKR(val)}`);
    } else if (actionModal === 'payment') {
      addPartyEntry({
        partyName: actionParty.trim() || 'Supplier Payment',
        type: 'payment_out',
        amount: val,
        billNumber: actionVoucher.trim() || undefined,
        notes: actionTitle.trim() || 'Calculator quick entry',
      });
      showToast(`Added supplier payment of ${formatPKR(val)}`);
    }

    setActionModal(null);
    setActionTitle('');
    setActionParty('');
    setActionVoucher('');
  };

  return (
    <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-3 sm:p-3.5 shadow-xl transition">
      {/* Toast banner inside calculator */}
      {actionNotice && (
        <div className="mb-2 bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between animate-fade-in shadow-md">
          <span>{actionNotice}</span>
          <button type="button" onClick={() => setActionNotice(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
              <span>Cashier Desk Calculator</span>
              {!isOpen && (
                <span className="text-[11px] font-mono text-emerald-400 bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700">
                  {formatPKR(currentNumericValue())}
                </span>
              )}
            </h3>
            <p className="text-[10px] text-slate-400">
              Quick tally, customer change, and direct apply to register
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          {isOpen && (
            <button
              type="button"
              onClick={() => setShowTape(!showTape)}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                showTape
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-700'
              }`}
              title="Toggle Calculation Tape History"
            >
              <History className="w-3.5 h-3.5" />
              <span className="text-[10px] hidden sm:inline">Tape ({tape.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-lg bg-slate-900/80 text-slate-400 hover:text-white border border-slate-700 transition"
            title={isOpen ? 'Collapse Calculator' : 'Expand Calculator'}
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-3 space-y-2.5 animate-fade-in">
          {/* Tape History Drawer */}
          {showTape && (
            <div className="bg-slate-900/90 border border-indigo-500/30 rounded-xl p-2.5 space-y-1.5 max-h-40 overflow-y-auto">
              <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                <span>Recent Tape Calculations</span>
                {tape.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTape([])}
                    className="text-rose-400 hover:underline font-normal text-[10px]"
                  >
                    Clear Tape
                  </button>
                )}
              </div>
              {tape.length === 0 ? (
                <div className="text-[11px] text-slate-500 text-center py-2">
                  No calculations recorded yet in this session.
                </div>
              ) : (
                tape.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setDisplay(String(item.result));
                      setExpression(item.expression);
                    }}
                    className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer text-xs transition"
                  >
                    <div className="text-slate-400 font-mono text-[11px] truncate max-w-[180px]">
                      {item.expression}
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] text-slate-500 font-mono">{item.timestamp}</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        {formatPKR(item.result)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Calculator Digital Display Screen */}
          <div className="bg-slate-950/90 border border-slate-700 rounded-xl p-3 shadow-inner text-right space-y-0.5">
            <div className="text-[11px] font-mono text-slate-400 min-h-[16px] truncate">
              {expression || ' '}
            </div>
            <div className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight break-all">
              {display}
            </div>
            <div className="text-[10px] text-emerald-400 font-semibold pt-0.5 flex items-center justify-between">
              <span className="text-slate-500">PKR Format:</span>
              <span>{formatPKR(currentNumericValue())}</span>
            </div>
          </div>

          {/* Keypad Layout */}
          <div className="grid grid-cols-4 gap-1.5 text-sm font-semibold select-none">
            {/* Row 1: Function Keys */}
            <button
              type="button"
              onClick={handleAllClear}
              className="py-2.5 rounded-xl bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 border border-rose-800/40 active:scale-95 transition"
            >
              AC
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="py-2.5 rounded-xl bg-slate-700/60 text-slate-300 hover:bg-slate-700 active:scale-95 transition"
            >
              C
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              className="py-2.5 rounded-xl bg-slate-700/60 text-slate-300 hover:bg-slate-700 flex items-center justify-center active:scale-95 transition"
              title="Backspace"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleOperator('÷')}
              className="py-2.5 rounded-xl bg-amber-600/30 text-amber-300 hover:bg-amber-600/50 border border-amber-500/30 font-bold active:scale-95 transition text-base"
            >
              ÷
            </button>

            {/* Row 2 */}
            <button
              type="button"
              onClick={() => handleDigit('7')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              7
            </button>
            <button
              type="button"
              onClick={() => handleDigit('8')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              8
            </button>
            <button
              type="button"
              onClick={() => handleDigit('9')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              9
            </button>
            <button
              type="button"
              onClick={() => handleOperator('×')}
              className="py-2.5 rounded-xl bg-amber-600/30 text-amber-300 hover:bg-amber-600/50 border border-amber-500/30 font-bold active:scale-95 transition text-base"
            >
              ×
            </button>

            {/* Row 3 */}
            <button
              type="button"
              onClick={() => handleDigit('4')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              4
            </button>
            <button
              type="button"
              onClick={() => handleDigit('5')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              5
            </button>
            <button
              type="button"
              onClick={() => handleDigit('6')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              6
            </button>
            <button
              type="button"
              onClick={() => handleOperator('-')}
              className="py-2.5 rounded-xl bg-amber-600/30 text-amber-300 hover:bg-amber-600/50 border border-amber-500/30 font-bold active:scale-95 transition text-base"
            >
              -
            </button>

            {/* Row 4 */}
            <button
              type="button"
              onClick={() => handleDigit('1')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              1
            </button>
            <button
              type="button"
              onClick={() => handleDigit('2')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              2
            </button>
            <button
              type="button"
              onClick={() => handleDigit('3')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              3
            </button>
            <button
              type="button"
              onClick={() => handleOperator('+')}
              className="py-2.5 rounded-xl bg-amber-600/30 text-amber-300 hover:bg-amber-600/50 border border-amber-500/30 font-bold active:scale-95 transition text-base"
            >
              +
            </button>

            {/* Row 5 */}
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleDigit('00')}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              00
            </button>
            <button
              type="button"
              onClick={handleDot}
              className="py-2.5 rounded-xl bg-slate-900/80 text-white hover:bg-slate-750 border border-slate-800 active:scale-95 transition font-mono"
            >
              .
            </button>
            <button
              type="button"
              onClick={handleEquals}
              className="py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 font-bold active:scale-95 transition text-base shadow-lg shadow-emerald-900/40"
            >
              =
            </button>
          </div>

          {/* Quick Register Action Shortcuts */}
          <div className="pt-1 space-y-1.5 border-t border-slate-700/60">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Apply Calculated Amount ({formatPKR(currentNumericValue())})</span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs">
              <button
                type="button"
                onClick={handleApplyToSale}
                className="bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 px-2 py-1.5 rounded-lg flex items-center justify-center gap-1 transition font-medium"
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Set Cash Sale</span>
              </button>

              <button
                type="button"
                onClick={() => setActionModal('expense')}
                className="bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 px-2 py-1.5 rounded-lg flex items-center justify-center gap-1 transition font-medium"
              >
                <MinusCircle className="w-3.5 h-3.5" />
                <span>+ Store Exp</span>
              </button>

              <button
                type="button"
                onClick={() => setActionModal('recovery')}
                className="bg-indigo-950/50 hover:bg-indigo-900/60 border border-indigo-500/40 text-indigo-300 px-2 py-1.5 rounded-lg flex items-center justify-center gap-1 transition font-medium"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Recovery In</span>
              </button>

              <button
                type="button"
                onClick={handleApplyToDeposit}
                className="bg-sky-950/50 hover:bg-sky-900/60 border border-sky-500/40 text-sky-300 px-2 py-1.5 rounded-lg flex items-center justify-center gap-1 transition font-medium"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Bank Deposit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Entry Modal for Expense / Ledger */}
      {actionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-4 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                {actionModal === 'expense' && <span className="text-rose-400">💸 Add Store Expense</span>}
                {actionModal === 'recovery' && <span className="text-emerald-400">👤 Customer Recovery In</span>}
                {actionModal === 'payment' && <span className="text-rose-400">👤 Supplier Payment Out</span>}
              </h3>
              <button
                type="button"
                onClick={() => setActionModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmActionModal} className="space-y-2.5 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">Amount:</span>
                <span className="text-base font-bold text-emerald-400 mono-num">
                  {formatPKR(currentNumericValue())}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  {actionModal === 'expense' ? 'Expense Title / Purpose' : 'Party / Customer / Supplier Name'}
                </label>
                <input
                  type="text"
                  required
                  value={actionModal === 'expense' ? actionTitle : actionParty}
                  onChange={(e) =>
                    actionModal === 'expense' ? setActionTitle(e.target.value) : setActionParty(e.target.value)
                  }
                  placeholder={
                    actionModal === 'expense' ? 'e.g. Generator Diesel, Tea, Cartage' : 'e.g. Haji Bashir Mart'
                  }
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:border-emerald-500 outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  {actionModal === 'expense' ? 'Paid To / Vendor (Optional)' : 'Bill / Invoice # (Optional)'}
                </label>
                <input
                  type="text"
                  value={actionModal === 'expense' ? actionParty : actionVoucher}
                  onChange={(e) =>
                    actionModal === 'expense' ? setActionParty(e.target.value) : setActionVoucher(e.target.value)
                  }
                  placeholder={actionModal === 'expense' ? 'e.g. Total Parco, Akram' : 'e.g. Bill # 409'}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white focus:border-emerald-500 outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActionModal(null)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-xl shadow-lg transition"
                >
                  Confirm & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
