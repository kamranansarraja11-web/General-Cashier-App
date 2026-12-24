import React from 'react';
import { Plus, Minus, RotateCcw, ArrowRight } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR } from '../../utils/formatters';

export const AllNotesTab: React.FC = () => {
  const { register, updateNoteCount, adjustNoteCount, calculations, setCurrentTab } = useRegister();

  const allNotes = [
    {
      denom: 5000 as const,
      label: 'Rs. 5,000',
      tagColor: 'bg-amber-950 text-amber-300 border-amber-600/40',
      borderColor: 'border-amber-500/20',
      desc: 'Five Thousand Note',
    },
    {
      denom: 1000 as const,
      label: 'Rs. 1,000',
      tagColor: 'bg-blue-950 text-blue-300 border-blue-600/40',
      borderColor: 'border-blue-500/20',
      desc: 'One Thousand Note',
    },
    {
      denom: 500 as const,
      label: 'Rs. 500',
      tagColor: 'bg-emerald-950 text-emerald-300 border-emerald-600/40',
      borderColor: 'border-emerald-500/20',
      desc: 'Five Hundred Note',
    },
    {
      denom: 100 as const,
      label: 'Rs. 100',
      tagColor: 'bg-rose-950 text-rose-300 border-rose-600/40',
      borderColor: 'border-rose-500/20',
      desc: 'One Hundred Note',
    },
    {
      denom: 50 as const,
      label: 'Rs. 50',
      tagColor: 'bg-purple-950 text-purple-300 border-purple-600/40',
      borderColor: 'border-purple-500/20',
      desc: 'Fifty Note',
    },
    {
      denom: 20 as const,
      label: 'Rs. 20',
      tagColor: 'bg-orange-950 text-orange-300 border-orange-600/40',
      borderColor: 'border-orange-500/20',
      desc: 'Twenty Note',
    },
    {
      denom: 10 as const,
      label: 'Rs. 10',
      tagColor: 'bg-lime-950 text-lime-300 border-lime-600/40',
      borderColor: 'border-lime-500/20',
      desc: 'Ten Note',
    },
    {
      denom: 1 as const,
      label: 'Rs. 1',
      tagColor: 'bg-teal-950 text-teal-300 border-teal-600/40',
      borderColor: 'border-teal-500/20',
      desc: 'One Rupee (Amount Counting)',
    },
  ];

  return (
    <div className="space-y-3 pb-6">
      {/* Header */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            Task 2: Complete Currency Breakdown
          </h2>
          <span className="text-[11px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            All Denominations (5k to Rs. 1)
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Enter quantity of all denominations from Rs. 5000 down to Rs. 1 plus coins of daily cash drawer.
        </p>
      </div>

      {/* Notes Grid / List */}
      <div className="space-y-2.5">
        {allNotes.map((item) => {
          const count = register.notesCount[item.denom] || 0;
          const total = count * item.denom;

          return (
            <div
              key={item.denom}
              className={`bg-slate-800/80 border ${item.borderColor} rounded-xl p-2.5 sm:p-3 space-y-2 shadow-sm`}
            >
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

              {/* Stepper & input */}
              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => adjustNoteCount(item.denom, -1)}
                  disabled={count <= 0}
                  className="w-9 h-9 rounded-lg bg-slate-700/80 hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-slate-700/80 flex items-center justify-center text-slate-200 active:scale-95 transition"
                >
                  <Minus className="w-3.5 h-3.5" />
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
                    className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-lg px-2 text-center text-sm font-bold text-white mono-num outline-none transition"
                  />
                  <span className="absolute right-2.5 top-2 text-[11px] text-slate-500 font-medium pointer-events-none">
                    pcs
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => adjustNoteCount(item.denom, 1)}
                  className="w-9 h-9 rounded-lg bg-slate-700/80 hover:bg-slate-700 flex items-center justify-center text-slate-200 active:scale-95 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {count > 0 && (
                  <button
                    type="button"
                    onClick={() => updateNoteCount(item.denom, 0)}
                    title="Clear"
                    className="w-7 h-9 rounded-lg text-slate-400 hover:text-rose-400 flex items-center justify-center transition"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Quick Increment Shortcuts */}
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                {[
                  { label: '+5', val: 5 },
                  { label: '+10', val: 10 },
                  { label: '+25', val: 25 },
                  { label: '+50', val: 50 },
                  { label: '+100 Bundle', val: 100 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => adjustNoteCount(item.denom, btn.val)}
                    className="px-2 py-0.5 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded text-[10px] font-semibold active:scale-95 transition mono-num"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        {/* Loose Coins / Others */}
        <div className="bg-slate-800/80 border border-slate-700/70 rounded-xl p-3 space-y-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black px-2 py-0.5 rounded-md border mono-num bg-slate-900 text-slate-200 border-slate-700">
                🪙 Coins & Sikka
              </span>
              <span className="text-[11px] text-slate-400">Loose change amount</span>
            </div>
            <div className="text-right">
              <div className="text-sm sm:text-base font-bold text-white mono-num">
                {formatPKR(register.notesCount.coins || 0)}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={register.notesCount.coins || ''}
              placeholder="Enter total loose coins (e.g. 350)"
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateNoteCount('coins', isNaN(val) ? 0 : val);
              }}
              className="w-full h-9 bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-lg px-3 text-sm font-bold text-white mono-num outline-none transition"
            />
            {register.notesCount.coins > 0 && (
              <button
                type="button"
                onClick={() => updateNoteCount('coins', 0)}
                className="w-8 h-9 rounded-lg text-slate-400 hover:text-rose-400 flex items-center justify-center transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* GRAND TOTAL ALL NOTES */}
      <div className="bg-gradient-to-r from-slate-800 via-slate-800 to-emerald-950/40 border-2 border-emerald-500/50 rounded-xl p-3.5 flex justify-between items-center shadow-xl">
        <div>
          <div className="text-xs font-semibold text-slate-200">Total Physical Cash in Hand</div>
          <div className="text-[11px] text-emerald-400 font-medium">
            {calculations.allNotesPieces} total notes counted + coins
          </div>
        </div>
        <div className="text-2xl sm:text-3xl font-black text-emerald-400 mono-num">
          {formatPKR(calculations.physicalCash)}
        </div>
      </div>

      {/* Next step button */}
      <button
        onClick={() => setCurrentTab('tab-ledger-entries')}
        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition"
      >
        <span>Proceed to Task 3: Party Ledger</span>
        <ArrowRight className="w-4 h-4 text-emerald-400" />
      </button>
    </div>
  );
};
