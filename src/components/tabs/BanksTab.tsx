import React, { useState } from 'react';
import {
  Landmark,
  Download,
  Share2,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';
import { downloadBanksPDF, shareBanksPDF } from '../../utils/pdfGenerator';

const BANK_ACCENTS: Record<string, string> = {
  bank_meezan: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  bank_ubl: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  bank_hbl: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  bank_alhabib: 'bg-green-500/20 text-green-300 border-green-500/40',
  bank_allied: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  bank_faisal: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  bank_mcb: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  bank_bop: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  bank_alfalah: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export const BanksTab: React.FC = () => {
  const {
    register,
    settings,
    bankAmounts,
    totalBanksAmount,
    updateBankAmount,
    addCustomBank,
    deleteCustomBank,
    clearAllBankAmounts,
    setBankDeposit,
  } = useRegister();

  const [newBankName, setNewBankName] = useState('');
  const [newBankAmount, setNewBankAmount] = useState('');
  const [newBankNote, setNewBankNote] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  const activeBanksCount = bankAmounts.filter((b) => (b.amount || 0) > 0).length;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2600);
  };

  const handleDownloadPDF = () => {
    downloadBanksPDF(register, settings, bankAmounts);
    confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
    showToast('Banks Amount PDF Document downloaded!');
  };

  const handleSharePDF = async () => {
    setSharing(true);
    try {
      const shared = await shareBanksPDF(register, settings, bankAmounts);
      showToast(shared ? 'Banks PDF shared!' : 'Banks PDF downloaded!');
    } finally {
      setSharing(false);
    }
  };

  const handleAddCustomBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName.trim()) return;
    const amt = parseFloat(newBankAmount) || 0;
    addCustomBank(newBankName.trim(), amt, newBankNote.trim());
    setNewBankName('');
    setNewBankAmount('');
    setNewBankNote('');
    showToast('Custom bank added!');
  };

  const handleSyncToRegisterDeposit = () => {
    setBankDeposit(totalBanksAmount);
    showToast(`Synced ${formatPKR(totalBanksAmount)} to Register Bank Deposit!`);
  };

  return (
    <div className="space-y-4 pb-6">
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-sky-600 text-white px-4 py-2 rounded-xl shadow-2xl font-semibold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header & Grand Total Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950/35 border border-sky-500/40 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-sky-500/20 shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-wide flex items-center gap-2 flex-wrap">
                <span>Amounts by Bank</span>
                <span className="text-[10px] bg-sky-500/20 text-sky-300 font-bold px-2 py-0.5 rounded-full border border-sky-500/30">
                  {bankAmounts.length} Banks
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Enter balances & deposit amounts per bank • {formatDateDisplay(register.date)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {totalBanksAmount > 0 && (
              <button
                type="button"
                onClick={clearAllBankAmounts}
                className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-rose-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Amounts</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSharePDF}
              disabled={sharing}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold border border-sky-500/30 flex items-center gap-1.5 transition active:scale-95"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{sharing ? 'Preparing...' : 'Share PDF'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-sky-900/40 border border-sky-400/30 flex items-center gap-1.5 transition active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Create Banks PDF</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-700/60">
          <div className="bg-slate-950/70 border border-sky-500/30 rounded-xl p-2.5 col-span-2 sm:col-span-2 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] text-sky-400 uppercase font-bold">Total Amount Across All Banks</div>
              <div className="text-xl sm:text-3xl font-black text-sky-300 mono-num mt-0.5">
                {formatPKR(totalBanksAmount)}
              </div>
            </div>
            <button
              type="button"
              onClick={handleSyncToRegisterDeposit}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-sky-300 border border-sky-500/30 flex items-center gap-1 shrink-0 transition active:scale-95"
              title="Set Register Bank Deposit to match this total"
            >
              <span>Sync to Deposit</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Active Banks</div>
            <div className="text-lg sm:text-xl font-black text-white mono-num mt-0.5">
              {activeBanksCount} <span className="text-xs font-medium text-slate-400">/ {bankAmounts.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Banks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {bankAmounts.map((bank, idx) => {
          const accent =
            BANK_ACCENTS[bank.id] || 'bg-slate-700/60 text-slate-200 border-slate-600/40';
          const sharePct =
            totalBanksAmount > 0 ? Math.round(((bank.amount || 0) / totalBanksAmount) * 100) : 0;

          return (
            <div
              key={bank.id}
              className="bg-slate-800/80 border border-slate-700/80 hover:border-sky-500/40 rounded-2xl p-3.5 shadow-sm space-y-2.5 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg border text-xs font-black flex items-center justify-center shrink-0 mono-num ${accent}`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white truncate">{bank.bankName}</h3>
                    <div className="text-[10px] text-slate-400 mono-num">
                      {sharePct > 0 ? `${sharePct}% of total bank amount` : 'Enter bank amount below'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-sm font-extrabold text-sky-300 mono-num">
                    {formatPKR(bank.amount || 0)}
                  </span>
                  {!bank.isDefault && (
                    <button
                      type="button"
                      onClick={() => deleteCustomBank(bank.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition"
                      title="Remove custom bank"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Amount & Notes Inputs */}
              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-7 relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-500 pointer-events-none">
                    Rs.
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={bank.amount === 0 ? '' : bank.amount}
                    placeholder="0"
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      updateBankAmount(bank.id, isNaN(val) ? 0 : val);
                    }}
                    className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-lg pl-8 pr-2.5 text-sm font-bold text-white mono-num outline-none transition"
                  />
                </div>

                <div className="col-span-5">
                  <input
                    type="text"
                    value={bank.notes || ''}
                    placeholder="Slip / note (opt)"
                    onChange={(e) => updateBankAmount(bank.id, bank.amount || 0, e.target.value)}
                    className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-lg px-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Quick Increment & Share Bar */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1 flex-wrap">
                  {[
                    { label: '+10k', val: 10000 },
                    { label: '+50k', val: 50000 },
                    { label: '+100k', val: 100000 },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => updateBankAmount(bank.id, (bank.amount || 0) + btn.val)}
                      className="px-2 py-0.5 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-semibold mono-num active:scale-95 transition"
                    >
                      {btn.label}
                    </button>
                  ))}
                  {bank.amount > 0 && (
                    <button
                      type="button"
                      onClick={() => updateBankAmount(bank.id, 0, '')}
                      className="px-1.5 py-0.5 text-[10px] text-rose-400 hover:text-rose-300 font-semibold"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {totalBanksAmount > 0 && (
                  <div className="w-20 h-1.5 bg-slate-900 rounded-full overflow-hidden shrink-0">
                    <div
                      className="h-full bg-sky-400 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, sharePct)}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Extra Bank + Download PDF Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <form
          onSubmit={handleAddCustomBank}
          className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-3.5 space-y-2.5"
        >
          <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-sky-400" />
            <span>Add Another Bank (Optional)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              value={newBankName}
              onChange={(e) => setNewBankName(e.target.value)}
              placeholder="Bank name..."
              className="bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-lg px-2.5 py-2 text-xs text-white placeholder-slate-500 outline-none"
              required
            />
            <input
              type="number"
              min="0"
              value={newBankAmount}
              onChange={(e) => setNewBankAmount(e.target.value)}
              placeholder="Amount (Rs.)"
              className="bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-lg px-2.5 py-2 text-xs text-white mono-num placeholder-slate-500 outline-none"
            />
            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Bank</span>
            </button>
          </div>
        </form>

        <div className="bg-sky-950/30 border border-sky-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-sky-300 uppercase tracking-wider">
              Grand Total All Banks
            </div>
            <div className="text-xl sm:text-2xl font-black text-white mono-num mt-0.5">
              {formatPKR(totalBanksAmount)}
            </div>
          </div>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-lg flex items-center gap-1.5 active:scale-95 transition shrink-0"
          >
            <FileText className="w-4 h-4" />
            <span>Download Banks PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
