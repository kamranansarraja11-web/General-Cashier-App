import React from 'react';
import { Plus, Minus, RotateCcw, ArrowRight } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR } from '../../utils/formatters';

export const MajorNotesTab: React.FC = () => {
  const { register, updateNoteCount, adjustNoteCount, calculations, setCurrentTab } = useRegister();

  const majorNotes = [
    {
      denom: 5000 as const,
      label: 'Rs. 5,000',
      tagColor: 'bg-amber-900/40 text-amber-300 border-amber-600/40',
      badgeBg: 'bg-amber-500/20 text-amber-300',
      borderColor: 'border-amber-500/30',
      desc: 'Five Thousand Rupees Note',
    },
    {
      denom: 1000 as const,
      label: 'Rs. 1,000',
      tagColor: 'bg-blue-900/40 text-blue-300 border-blue-600/40',
      badgeBg: 'bg-blue-500/20 text-blue-300',
      borderColor: 'border-blue-500/30',
      desc: 'One Thousand Rupees Note',
    },
    {
      denom: 500 as const,
      label: 'Rs. 500',
      tagColor: 'bg-emerald-900/40 text-emerald-300 border-emerald-600/40',
      badgeBg: 'bg-emerald-500/20 text-emerald-300',
      borderColor: 'border-emerald-500/30',
      desc: 'Five Hundred Rupees Note',
    },
    {
      denom: 1 as const,
      label: 'Rs. 1',
      tagColor: 'bg-teal-900/40 text-teal-300 border-teal-600/40',
      badgeBg: 'bg-teal-500/20 text-teal-300',
      borderColor: 'border-teal-500/30',
      desc: 'One Rupee (Amount Counting)',
    },
  ];

  return (
    <div className="space-y-3 pb-6">
      {/* Tab Header Card */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Task 1: Major Denominations
          </h2>
          <span className="text-[11px] text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            Rs. 5000, 1000, 500, 1
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Enter the quantity/amount of major denominations including Rs. 1 by amount counting.
        </p>
      </div>

      {/* Major Notes List */}
      <div className="space-y-3">
        {majorNotes.map((item) => {
          const count = register.notesCount[item.denom] || 0;
          const total = count * item.denom;

          return (
            <div
              key={item.denom}
              className={`bg-slate-800/80 border ${item.borderColor} rounded-xl p-3.5 space-y-2.5 shadow-md`}
            >
              {/* Top row: Note denomination name and subtotal */}
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <span className={`text-xs font-black px-2 py-0.5 rounded-md border mono-num ${item.tagColor}`}>
                    {item.label}
                  </span>
                  <span className="text-[11px] text-slate-400 hidden xs:inline">{item.desc}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm sm:text-base font-bold text-white mono-num">
                    {formatPKR(total)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {count} {count === 1 ? 'note' : 'notes'}
                  </div>
                </div>
              </div>

              {/* Middle row: Direct quantity input with stepper */}
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => adjustNoteCount(item.denom, -1)}
                  disabled={count <= 0}
                  className="w-10 h-10 rounded-lg bg-slate-700/80 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-700/80 flex items-center justify-center text-slate-200 active:scale-95 transition"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <div className="flex-1 relative">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={count === 0 ? '' : count}
                    placeholder="0"
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      updateNoteCount(item.denom, isNaN(val) ? 0 : val);
                    }}
                    className="w-full h-10 bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-3 text-center text-base font-bold text-white mono-num outline-none transition"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-medium pointer-events-none">
                    pcs
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => adjustNoteCount(item.denom, 1)}
                  className="w-10 h-10 rounded-lg bg-slate-700/80 hover:bg-slate-700 flex items-center justify-center text-slate-200 active:scale-95 transition"
                >
                  <Plus className="w-4 h-4" />
                </button>

                {count > 0 && (
                  <button
                    type="button"
                    onClick={() => updateNoteCount(item.denom, 0)}
                    title="Clear"
                    className="w-8 h-10 rounded-lg text-slate-400 hover:text-rose-400 flex items-center justify-center transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick increment buttons */}
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                <span className="text-[10px] text-slate-400 font-medium mr-1">Quick Add:</span>
                {[
                  { label: '+5', val: 5 },
                  { label: '+10', val: 10 },
                  { label: '+20', val: 20 },
                  { label: '+50', val: 50 },
                  { label: '+100 Bundle', val: 100 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => adjustNoteCount(item.denom, btn.val)}
                    className="px-2 py-1 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-semibold active:scale-95 transition mono-num"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Box */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-850 border-2 border-amber-500/40 rounded-xl p-3.5 flex justify-between items-center shadow-lg">
        <div>
          <div className="text-xs font-semibold text-slate-300">Total Major Amount (5k, 1k, 500, 1)</div>
          <div className="text-[11px] text-amber-400 font-medium">
            {calculations.majorPieces} items counted
          </div>
        </div>
        <div className="text-xl sm:text-2xl font-black text-amber-400 mono-num">
          {formatPKR(calculations.majorTotal)}
        </div>
      </div>

      {/* Jump to Next Step */}
      <button
        onClick={() => setCurrentTab('tab-all-notes')}
        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition"
      >
        <span>Proceed to Task 2: Complete Currency Breakdown</span>
        <ArrowRight className="w-4 h-4 text-emerald-400" />
      </button>
    </div>
  );
};
