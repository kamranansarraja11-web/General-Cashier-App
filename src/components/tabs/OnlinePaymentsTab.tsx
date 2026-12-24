import React, { useState } from 'react';
import { Plus, Trash2, CreditCard, Search, ArrowRight, Smartphone } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { OnlinePaymentMethod } from '../../types/cashier';
import { formatPKR, getPaymentMethodLabel } from '../../utils/formatters';

export const OnlinePaymentsTab: React.FC = () => {
  const { register, addOnlinePayment, deleteOnlinePayment, calculations, setCurrentTab } = useRegister();

  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [method, setMethod] = useState<OnlinePaymentMethod>('meezan_bank');
  const [amount, setAmount] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');

  const methods: { key: OnlinePaymentMethod; label: string; icon: string }[] = [
    { key: 'meezan_bank', label: 'Meezan Bank Transfer', icon: '🏦' },
    { key: 'pos_card', label: 'POS Card Swipe (Visa/MC)', icon: '💳' },
    { key: 'easypaisa', label: 'EasyPaisa Wallet / QR', icon: '📱' },
    { key: 'jazzcash', label: 'JazzCash Wallet / QR', icon: '📲' },
    { key: 'raast', label: 'Raast P2M / Instant Pay', icon: '⚡' },
    { key: 'hbl', label: 'HBL / Konnect Transfer', icon: '🏛️' },
    { key: 'bank_alfalah', label: 'Bank Alfalah Transfer', icon: '🏢' },
    { key: 'other_bank', label: 'Other Digital / Online', icon: '🌐' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!referenceNumber.trim() || isNaN(numAmount) || numAmount <= 0) return;

    addOnlinePayment({
      customerName: customerName.trim() || undefined,
      method,
      amount: numAmount,
      referenceNumber: referenceNumber.trim(),
    });

    // Reset
    setCustomerName('');
    setAmount('');
    setReferenceNumber('');
    setShowAddForm(false);
  };

  const filteredPayments = register.onlinePayments.filter((o) => {
    const term = searchTerm.toLowerCase();
    return (
      (o.customerName && o.customerName.toLowerCase().includes(term)) ||
      o.referenceNumber.toLowerCase().includes(term) ||
      getPaymentMethodLabel(o.method).toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-3 pb-6">
      {/* Header */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Task 6: Online & Digital Payments
          </h2>
          <span className="text-[11px] text-amber-400 font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            Card & Bank
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Track sales collected digitally via POS debit cards, Raast, Meezan/HBL bank transfers, and JazzCash/EasyPaisa.
        </p>
      </div>

      {/* Highlights: Digital Collections & Total Revenue */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-gradient-to-br from-slate-800 to-amber-950/40 border border-amber-500/30 rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Digital Collections</div>
          <div className="text-lg sm:text-xl font-bold text-amber-300 mono-num mt-1">
            {formatPKR(calculations.onlinePaymentsTotal)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {register.onlinePayments.length} transactions
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-800 to-emerald-950/40 border border-emerald-500/30 rounded-xl p-3">
          <div className="text-[10px] text-slate-400 uppercase font-semibold">Total Store Turnover</div>
          <div className="text-lg sm:text-xl font-bold text-emerald-400 mono-num mt-1">
            {formatPKR(calculations.totalTurnover)}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Cash Sale + Digital Collections
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
          <input
            type="text"
            placeholder="Search txn code, customer, bank..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs px-3 py-2 rounded-lg flex items-center space-x-1.5 active:scale-95 transition shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Close' : 'Add Online Payment'}</span>
        </button>
      </div>

      {/* Add Payment Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-800/95 border-2 border-amber-500/40 rounded-xl p-3.5 space-y-3 shadow-xl animate-fade-in"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-amber-400" />
              <span>Record Digital Collection</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Payment Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as OnlinePaymentMethod)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {methods.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.icon} {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Amount (PKR) *</label>
              <input
                type="number"
                required
                min="1"
                step="any"
                inputMode="decimal"
                placeholder="e.g. 15000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold mono-num focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Txn ID / Approval Ref *</label>
              <input
                type="text"
                required
                placeholder="e.g. MZ-992140 / POS-441"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Customer Name (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Tariq Mehmood"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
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
              className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-sm transition"
            >
              Save Payment
            </button>
          </div>
        </form>
      )}

      {/* Payments List */}
      <div className="space-y-2">
        {filteredPayments.length === 0 ? (
          <div className="bg-slate-800/40 border border-dashed border-slate-700 rounded-xl p-6 text-center text-slate-400 text-xs">
            No digital / online payments logged yet. Tap &ldquo;Add Online Payment&rdquo; to add Meezan, POS card, JazzCash or Raast transaction.
          </div>
        ) : (
          filteredPayments.map((p) => (
            <div
              key={p.id}
              className="bg-slate-800/80 border border-slate-700/70 hover:border-slate-600 rounded-xl p-3 flex justify-between items-center transition shadow-sm"
            >
              <div className="flex items-start space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-white">{getPaymentMethodLabel(p.method)}</span>
                    <span className="text-[9px] bg-slate-700 text-slate-300 px-1.5 py-0.2 rounded font-mono">
                      Ref: {p.referenceNumber}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    {p.customerName && <span>Customer: {p.customerName}</span>}
                    <span>• {p.timestamp}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2.5">
                <div className="text-xs sm:text-sm font-bold text-amber-300 mono-num text-right">
                  +{formatPKR(p.amount)}
                </div>
                <button
                  onClick={() => deleteOnlinePayment(p.id)}
                  className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-700 transition"
                  title="Delete Payment"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Return to Dashboard */}
      <button
        onClick={() => setCurrentTab('tab-summary')}
        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition"
      >
        <span>Back to Register Dashboard</span>
        <ArrowRight className="w-4 h-4 text-emerald-400" />
      </button>
    </div>
  );
};
