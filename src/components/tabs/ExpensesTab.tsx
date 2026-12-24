import React, { useState } from 'react';
import { Plus, Trash2, Receipt, Search, ArrowRight } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { ExpenseCategory } from '../../types/cashier';
import { formatPKR, getCategoryLabel } from '../../utils/formatters';

export const ExpensesTab: React.FC = () => {
  const { register, addExpense, deleteExpense, calculations, setCurrentTab } = useRegister();

  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('tea_refreshment');
  const [amount, setAmount] = useState('');
  const [voucherNumber, setVoucherNumber] = useState('');
  const [paidTo, setPaidTo] = useState('');

  const categories: { key: ExpenseCategory; label: string; icon: string }[] = [
    { key: 'tea_refreshment', label: 'Chai & Refreshment', icon: '☕' },
    { key: 'utility_diesel', label: 'Generator Diesel & Fuel', icon: '⛽' },
    { key: 'staff_wages', label: 'Staff Daily Wages / Peshgi', icon: '👷' },
    { key: 'packaging_bags', label: 'Shoppers & Bags', icon: '🛍️' },
    { key: 'cartage_transport', label: 'Cartage & Loader', icon: '🚚' },
    { key: 'store_maintenance', label: 'Maintenance & Cleaning', icon: '🧹' },
    { key: 'miscellaneous', label: 'Miscellaneous Petty Cash', icon: '🧾' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) return;

    addExpense({
      title: title.trim(),
      category,
      amount: numAmount,
      voucherNumber: voucherNumber.trim() || undefined,
      paidTo: paidTo.trim() || undefined,
    });

    // Reset
    setTitle('');
    setAmount('');
    setVoucherNumber('');
    setPaidTo('');
    setShowAddForm(false);
  };

  const filteredExpenses = register.expenses.filter((e) => {
    const term = searchTerm.toLowerCase();
    return (
      e.title.toLowerCase().includes(term) ||
      (e.voucherNumber && e.voucherNumber.toLowerCase().includes(term)) ||
      (e.paidTo && e.paidTo.toLowerCase().includes(term)) ||
      getCategoryLabel(e.category).toLowerCase().includes(term)
    );
  });

  // Calculate totals by category
  const categoryTotals = categories.map((cat) => {
    const total = register.expenses
      .filter((e) => e.category === cat.key)
      .reduce((sum, e) => sum + e.amount, 0);
    return { ...cat, total };
  }).filter(c => c.total > 0);

  return (
    <div className="space-y-3 pb-6">
      {/* Header */}
      <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3.5 shadow-sm">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400"></span>
            Task 5: Store Expenses (Kharcha)
          </h2>
          <span className="text-[11px] text-rose-400 font-semibold bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
            Petty Cash
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Record daily store operating expenses paid out of cash register drawer.
        </p>
      </div>

      {/* Summary Total Card */}
      <div className="bg-gradient-to-r from-slate-800 to-rose-950/40 border-2 border-rose-500/40 rounded-xl p-3.5 flex justify-between items-center shadow-md">
        <div>
          <div className="text-xs font-semibold text-slate-300">Total Store Expenses Today</div>
          <div className="text-[11px] text-rose-400 font-medium">
            {register.expenses.length} petty cash vouchers
          </div>
        </div>
        <div className="text-2xl font-black text-rose-400 mono-num">
          {formatPKR(calculations.expensesTotal)}
        </div>
      </div>

      {/* Category Breakdown Chips */}
      {categoryTotals.length > 0 && (
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Expenses By Category
          </div>
          <div className="grid grid-cols-2 gap-2">
            {categoryTotals.map((cat) => (
              <div
                key={cat.key}
                className="bg-slate-900/60 border border-slate-700/50 rounded-lg p-2 flex justify-between items-center"
              >
                <div className="flex items-center space-x-1.5 truncate">
                  <span className="text-xs">{cat.icon}</span>
                  <span className="text-[11px] text-slate-300 truncate">{cat.label}</span>
                </div>
                <span className="text-xs font-bold text-rose-300 mono-num ml-1 shrink-0">
                  {formatPKR(cat.total)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="flex items-center space-x-2">
        <div className="flex-1 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
          <input
            type="text"
            placeholder="Search expense description, voucher, person..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs px-3 py-2 rounded-lg flex items-center space-x-1.5 active:scale-95 transition shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showAddForm ? 'Close' : 'Add Voucher'}</span>
        </button>
      </div>

      {/* Add Expense Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-800/95 border-2 border-rose-500/40 rounded-xl p-3.5 space-y-3 shadow-xl animate-fade-in"
        >
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-rose-400" />
              <span>Record Expense Voucher</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Expense Description *</label>
              <input
                type="text"
                required
                placeholder="e.g. Generator Diesel 10L"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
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
                placeholder="e.g. 2900"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white font-bold mono-num focus:outline-none focus:border-rose-400"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
            >
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.icon} {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Voucher # (Optional)</label>
              <input
                type="text"
                placeholder="e.g. EXP-108"
                value={voucherNumber}
                onChange={(e) => setVoucherNumber(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Paid To / Recipient</label>
              <input
                type="text"
                placeholder="e.g. Total Parco Pump"
                value={paidTo}
                onChange={(e) => setPaidTo(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-400"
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
              className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-sm transition"
            >
              Save Voucher
            </button>
          </div>
        </form>
      )}

      {/* Expenses List */}
      <div className="space-y-2">
        {filteredExpenses.length === 0 ? (
          <div className="bg-slate-800/40 border border-dashed border-slate-700 rounded-xl p-6 text-center text-slate-400 text-xs">
            No expenses recorded yet. Tap &ldquo;Add Voucher&rdquo; to log store chai, fuel, shopper bags or wages.
          </div>
        ) : (
          filteredExpenses.map((e) => (
            <div
              key={e.id}
              className="bg-slate-800/80 border border-slate-700/70 hover:border-slate-600 rounded-xl p-3 flex justify-between items-center transition shadow-sm"
            >
              <div className="flex items-start space-x-2.5">
                <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-bold text-white">{e.title}</span>
                    {e.voucherNumber && (
                      <span className="text-[9px] bg-slate-700 text-slate-300 px-1.5 py-0.2 rounded font-mono">
                        #{e.voucherNumber}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="text-rose-300/80">{getCategoryLabel(e.category)}</span>
                    {e.paidTo && <span>• Paid: {e.paidTo}</span>}
                    <span>• {e.timestamp}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2.5">
                <div className="text-xs sm:text-sm font-bold text-rose-400 mono-num text-right">
                  -{formatPKR(e.amount)}
                </div>
                <button
                  onClick={() => deleteExpense(e.id)}
                  className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-700 transition"
                  title="Delete Voucher"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Next step button */}
      <button
        onClick={() => setCurrentTab('tab-online')}
        className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 border border-slate-700 transition"
      >
        <span>Proceed to Task 6: Online Payments</span>
        <ArrowRight className="w-4 h-4 text-emerald-400" />
      </button>
    </div>
  );
};
