import React, { useState } from 'react';
import { Plus, Trash2, ArrowDownRight, ArrowUpRight, Search, ArrowRight } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { PartyTransactionType } from '../../types/cashier';
import { formatPKR } from '../../utils/formatters';

export const PartyLedgerTab: React.FC = () => {
  const { register, addPartyEntry, deletePartyEntry, calculations, setCurrentTab } = useRegister();

  const [showAddForm, setShowAddForm] = useState(false);
  const [filterType, setFilterType] = useState<'all' | PartyTransactionType>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [partyName, setPartyName] = useState('');
  const [type, setType] = useState<PartyTransactionType>('payment_out');
  const [amount, setAmount] = useState('');
  const [billNumber, setBillNumber] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!partyName.trim() || isNaN(numAmount) || numAmount <= 0) return;

    addPartyEntry({
      partyName: partyName.trim(),
      type,
      amount: numAmount,
      billNumber: billNumber.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    // Reset form
    setPartyName('');
    setAmount('');
    setBillNumber('');
    setNotes('');
    setShowAddForm(false);
  };

  const filteredEntries = register.partyEntries.filter((p) => {
    const matchesFilter = filterType === 'all' || p.type === filterType;
    const matchesSearch =
      p.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.billNumber && p.billNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (p.notes && p.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const popularDistributors = [
    'Unilever Pakistan',
    'Nestlé Pakistan',
    'Pepsi / Cola Next',
    'Shan Foods',
    'National Foods',
    'Engro Foods (Olpers)',
    'Customer Khata Udhar',
  ];

  return (
    <div className="space-y-3 pb-6">
      {/* Header */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
            Task 3: Party & Supplier Ledger
          </h2>
          <span className="text-[11px] text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            Debits & Credits
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Record customer credit recoveries (Cash IN) and distributor/vendor settlements (Cash OUT).
        </p>
      </div>

      {/* Metric Summary Card */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-slate-800/80 border border-emerald-500/30 rounded-xl p-2.5 text-center">
          <div className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
            <ArrowDownRight className="w-3 h-3 text-emerald-400" />
            <span>Recoveries (IN)</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-emerald-400 mono-num mt-0.5 truncate">
            {formatPKR(calculations.partyRecoveryTotal)}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-rose-500/30 rounded-xl p-2.5 text-center">
          <div className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
            <ArrowUpRight className="w-3 h-3 text-rose-400" />
            <span>Payments (OUT)</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-rose-400 mono-num mt-0.5 truncate">
            {formatPKR(calculations.partyPaymentTotal)}
          </div>
        </div>

        <div className="bg-slate-800/80 border border-indigo-500/30 rounded-xl p-2.5 text-center">
          <div className="text-[10px] text-slate-400">Net Party Flow</div>
          <div className={`text-xs sm:text-sm font-bold mono-num mt-0.5 truncate ${
            calculations.netPartyFlow >= 0 ? 'text-indigo-400' : 'text-amber-400'
          }`}>
            {calculations.netPartyFlow >= 0 ? `+${formatPKR(calculations.netPartyFlow)}` : formatPKR(calculations.netPartyFlow)}
          </div>
        </div>
      </div>

      {/* Action Bar: Add Entry Button & Search */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
          <input
            type="text"
            placeholder="Search party name or bill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-3 py-2 rounded-lg flex items-center space-x-1.5 active:scale-95 transition shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Close' : 'Add Entry'}</span>
        </button>
      </div>

      {/* Add Entry Form Dropdown */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-800/95 border-2 border-indigo-500/40 rounded-xl p-3.5 space-y-3 shadow-xl animate-fade-in"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              New Party Transaction
            </h3>
            <div className="flex space-x-1">
              <button
                type="button"
                onClick={() => setType('payment_out')}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
                  type === 'payment_out'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                🔴 Payment (OUT)
              </button>
              <button
                type="button"
                onClick={() => setType('recovery_in')}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
                  type === 'recovery_in'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                🟢 Recovery (IN)
              </button>
            </div>
          </div>

          {/* Quick presets */}
          <div>
            <div className="text-[10px] text-slate-400 mb-1">Quick Select Party:</div>
            <div className="flex flex-wrap gap-1">
              {popularDistributors.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  onClick={() => setPartyName(dist)}
                  className="text-[10px] bg-slate-700/70 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded transition"
                >
                  {dist}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Party / Vendor Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Unilever Distributor"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Amount (PKR) *</label>
              <input
                type="number"
                required
                min="1"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 25000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold mono-num focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Bill / Invoice Reference #</label>
              <input
                type="text"
                placeholder="e.g. INV-9042"
                value={billNumber}
                onChange={(e) => setBillNumber(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Notes / Description</label>
              <input
                type="text"
                placeholder="e.g. Cooking oil delivery payment"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-sm transition"
            >
              Save Transaction
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex space-x-1.5 border-b border-slate-800 pb-1">
        {(['all', 'recovery_in', 'payment_out'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
              filterType === t
                ? 'bg-slate-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {t === 'all' ? 'All Entries' : t === 'recovery_in' ? '🟢 Recoveries (IN)' : '🔴 Payments (OUT)'}
          </button>
        ))}
      </div>

      {/* Entries List */}
      <div className="space-y-2">
        {filteredEntries.length === 0 ? (
          <div className="bg-slate-800/40 border border-dashed border-slate-700 rounded-xl p-6 text-center text-slate-400 text-xs">
            No party ledger entries match your filter. Tap &ldquo;Add Entry&rdquo; to record a customer recovery or supplier payment.
          </div>
        ) : (
          filteredEntries.map((p) => {
            const isRecovery = p.type === 'recovery_in';
            return (
              <div
                key={p.id}
                className="bg-slate-800/80 border border-slate-700/70 hover:border-slate-600 rounded-xl p-3 flex justify-between items-center transition shadow-sm"
              >
                <div className="flex items-start space-x-2.5">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isRecovery ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                  }`}>
                    {isRecovery ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-white">{p.partyName}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                        isRecovery ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                      }`}>
                        {isRecovery ? 'Recovery IN' : 'Payment OUT'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      {p.billNumber && <span>Ref: #{p.billNumber}</span>}
                      {p.notes && <span>• {p.notes}</span>}
                      <span>• {p.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2.5">
                  <div className={`text-xs sm:text-sm font-bold mono-num text-right ${
                    isRecovery ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {isRecovery ? `+${formatPKR(p.amount)}` : `-${formatPKR(p.amount)}`}
                  </div>
                  <button
                    onClick={() => deletePartyEntry(p.id)}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-700 transition"
                    title="Delete Entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Next step button */}
      <button
        onClick={() => setCurrentTab('tab-daily-calc')}
        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition"
      >
        <span>Proceed to Task 4: Balance Calculation</span>
        <ArrowRight className="w-4 h-4 text-emerald-400" />
      </button>
    </div>
  );
};
