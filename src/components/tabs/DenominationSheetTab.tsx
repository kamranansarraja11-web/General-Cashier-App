import React, { useMemo, useState } from 'react';
import {
  FileText,
  Download,
  Share2,
  Plus,
  Minus,
  RotateCcw,
  Banknote,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';
import { downloadDenominationPDF, shareDenominationPDF } from '../../utils/pdfGenerator';

const SHEET_DENOMINATIONS = [
  {
    denom: 5000 as const,
    label: 'Rs. 5,000',
    badgeClass: 'bg-amber-950/90 text-amber-300 border-amber-500/40',
    rowAccent: 'border-amber-500/20',
  },
  {
    denom: 1000 as const,
    label: 'Rs. 1,000',
    badgeClass: 'bg-blue-950/90 text-blue-300 border-blue-500/40',
    rowAccent: 'border-blue-500/20',
  },
  {
    denom: 500 as const,
    label: 'Rs. 500',
    badgeClass: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/40',
    rowAccent: 'border-emerald-500/20',
  },
  {
    denom: 100 as const,
    label: 'Rs. 100',
    badgeClass: 'bg-rose-950/90 text-rose-300 border-rose-500/40',
    rowAccent: 'border-rose-500/20',
  },
  {
    denom: 50 as const,
    label: 'Rs. 50',
    badgeClass: 'bg-purple-950/90 text-purple-300 border-purple-500/40',
    rowAccent: 'border-purple-500/20',
  },
  {
    denom: 20 as const,
    label: 'Rs. 20',
    badgeClass: 'bg-orange-950/90 text-orange-300 border-orange-500/40',
    rowAccent: 'border-orange-500/20',
  },
  {
    denom: 10 as const,
    label: 'Rs. 10',
    badgeClass: 'bg-lime-950/90 text-lime-300 border-lime-500/40',
    rowAccent: 'border-lime-500/20',
  },
];

export const DenominationSheetTab: React.FC = () => {
  const { register, settings, updateNoteCount, adjustNoteCount } = useRegister();
  const [pdfToast, setPdfToast] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);

  const summary = useMemo(() => {
    let totalNotes = 0;
    let totalAmount = 0;
    SHEET_DENOMINATIONS.forEach(({ denom }) => {
      const qty = register.notesCount[denom] || 0;
      totalNotes += qty;
      totalAmount += qty * denom;
    });
    return { totalNotes, totalAmount };
  }, [register.notesCount]);

  const handleDownloadPDF = () => {
    downloadDenominationPDF(register, settings);
    confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
    setPdfToast('Denomination PDF Report downloaded!');
    setTimeout(() => setPdfToast(null), 2600);
  };

  const handleSharePDF = async () => {
    setSharing(true);
    try {
      const shared = await shareDenominationPDF(register, settings);
      setPdfToast(shared ? 'Denomination PDF shared!' : 'Denomination PDF downloaded!');
      setTimeout(() => setPdfToast(null), 2600);
    } finally {
      setSharing(false);
    }
  };

  const handleClearSheet = () => {
    SHEET_DENOMINATIONS.forEach(({ denom }) => {
      updateNoteCount(denom, 0);
    });
  };

  return (
    <div className="space-y-4 pb-6">
      {pdfToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-2xl font-semibold text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{pdfToast}</span>
        </div>
      )}

      {/* Header & Summary Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950/30 border border-emerald-500/40 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white tracking-wide flex items-center gap-2 flex-wrap">
                <span>Currency Notes Denomination Sheet</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Rs. 5000 – Rs. 10
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Enter note quantities for Rs: 5000, 1000, 500, 100, 50, 20 & 10 • {formatDateDisplay(register.date)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {summary.totalNotes > 0 && (
              <button
                type="button"
                onClick={handleClearSheet}
                className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-rose-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition active:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleSharePDF}
              disabled={sharing}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-1.5 transition active:scale-95"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{sharing ? 'Preparing...' : 'Share PDF'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-900/40 border border-emerald-400/30 flex items-center gap-1.5 transition active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Generate PDF Report</span>
            </button>
          </div>
        </div>

        {/* Live KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-700/60">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
            <div className="text-[10px] text-slate-400 uppercase font-bold">Total Notes (7 Types)</div>
            <div className="text-lg sm:text-xl font-black text-white mono-num mt-0.5">
              {summary.totalNotes.toLocaleString('en-PK')} <span className="text-xs font-medium text-slate-400">pcs</span>
            </div>
          </div>

          <div className="bg-slate-950/70 border border-emerald-500/30 rounded-xl p-2.5 col-span-1 sm:col-span-2 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-emerald-400 uppercase font-bold">Grand Total Amount</div>
              <div className="text-xl sm:text-3xl font-black text-emerald-300 mono-num mt-0.5">
                {formatPKR(summary.totalAmount)}
              </div>
            </div>
            <FileText className="w-7 h-7 text-emerald-500/40 hidden sm:block" />
          </div>
        </div>
      </div>

      {/* 7 Denomination Rows */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3 sm:p-4 shadow-lg space-y-2.5">
        <div className="hidden sm:grid sm:grid-cols-12 gap-3 px-3 pb-2 border-b border-slate-700/60 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <div className="col-span-3">Denomination</div>
          <div className="col-span-5 text-center">Notes Quantity</div>
          <div className="col-span-2 text-center">Quick Add</div>
          <div className="col-span-2 text-right">Amount (PKR)</div>
        </div>

        {SHEET_DENOMINATIONS.map((item) => {
          const qty = register.notesCount[item.denom] || 0;
          const rowTotal = qty * item.denom;

          return (
            <div
              key={item.denom}
              className={`bg-slate-900/75 border ${item.rowAccent} rounded-xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-center`}
            >
              {/* Denomination Label */}
              <div className="sm:col-span-3 flex items-center justify-between sm:justify-start gap-2">
                <span className={`text-xs sm:text-sm font-black px-2.5 py-1 rounded-lg border mono-num ${item.badgeClass}`}>
                  {item.label}
                </span>
                <div className="sm:hidden text-right">
                  <div className="text-sm font-extrabold text-white mono-num">{formatPKR(rowTotal)}</div>
                  <div className="text-[10px] text-slate-400">{qty} notes</div>
                </div>
              </div>

              {/* Quantity Controls */}
              <div className="sm:col-span-5 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => adjustNoteCount(item.denom, -1)}
                  disabled={qty <= 0}
                  className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 flex items-center justify-center text-slate-200 border border-slate-700 active:scale-95 transition shrink-0"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <div className="flex-1 relative">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={qty === 0 ? '' : qty}
                    placeholder="0"
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      updateNoteCount(item.denom, isNaN(val) ? 0 : val);
                    }}
                    className="w-full h-9 bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-lg px-2.5 text-center text-sm font-bold text-white mono-num outline-none transition"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => adjustNoteCount(item.denom, 1)}
                  className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 border border-slate-700 active:scale-95 transition shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {qty > 0 && (
                  <button
                    type="button"
                    onClick={() => updateNoteCount(item.denom, 0)}
                    title={`Reset ${item.label}`}
                    className="w-8 h-9 rounded-lg text-slate-400 hover:text-rose-400 flex items-center justify-center transition shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Bundle Add */}
              <div className="sm:col-span-2 flex items-center justify-start sm:justify-center gap-1 flex-wrap">
                {[10, 50, 100].map((step) => (
                  <button
                    key={step}
                    type="button"
                    onClick={() => adjustNoteCount(item.denom, step)}
                    className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md text-[10px] font-bold border border-slate-700/80 active:scale-95 transition mono-num"
                  >
                    +{step}
                  </button>
                ))}
              </div>

              {/* Line Total */}
              <div className="hidden sm:block sm:col-span-2 text-right">
                <div className="text-sm font-extrabold text-emerald-300 mono-num">
                  {formatPKR(rowTotal)}
                </div>
                <div className="text-[10px] text-slate-400 mono-num">
                  {qty} × {item.denom}
                </div>
              </div>
            </div>
          );
        })}

        {/* Table Grand Total Row */}
        <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
              Denomination Slip Total (Rs. 5000 to Rs. 10)
            </div>
            <div className="text-[11px] text-slate-400">
              {summary.totalNotes.toLocaleString('en-PK')} total notes counted across 7 denominations
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-2xl font-black text-emerald-300 mono-num">
              {formatPKR(summary.totalAmount)}
            </div>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow flex items-center gap-1.5 transition active:scale-95"
            >
              <FileText className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
