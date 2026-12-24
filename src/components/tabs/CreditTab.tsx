import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Search,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  Phone,
  MessageCircle,
  FileText,
  Download,
  Share2,
  RotateCcw,
  UserPlus,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
  ArrowDownRight,
  ArrowUpRight,
  Sparkles,
  Building,
  Users,
  Wallet,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';
import { CreditAccount, CreditAccountCategory } from '../../types/cashier';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';
import { shareToWhatsAppDirect } from '../../utils/whatsappGenerator';
import * as XLSX from 'xlsx';

export const CreditTab: React.FC = () => {
  const {
    creditAccounts,
    totalCreditBalance,
    addCreditTransaction,
    updateCreditAccount,
    addCreditAccount,
    deleteCreditAccount,
    resetCreditAccounts,
    register,
    settings,
  } = useRegister();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [balanceFilter, setBalanceFilter] = useState<'all' | 'outstanding' | 'settled'>('all');

  // Expanded ledger history for specific accounts
  const [expandedAccountIds, setExpandedAccountIds] = useState<Record<string, boolean>>({});

  // Transaction Modal State (Add Credit / Record Payment)
  const [txModal, setTxModal] = useState<{
    isOpen: boolean;
    account: CreditAccount | null;
    type: 'credit_given' | 'payment_received';
  }>({
    isOpen: false,
    account: null,
    type: 'credit_given',
  });
  const [txAmount, setTxAmount] = useState<string>('');
  const [txNotes, setTxNotes] = useState<string>('');
  const [txBillNumber, setTxBillNumber] = useState<string>('');
  const [syncToRegisterDrawer, setSyncToRegisterDrawer] = useState<boolean>(true);

  // New Account Modal State
  const [isNewAccountModalOpen, setIsNewAccountModalOpen] = useState<boolean>(false);
  const [newAccName, setNewAccName] = useState<string>('');
  const [newAccCategory, setNewAccCategory] = useState<CreditAccountCategory>('customer_khata');
  const [newAccPhone, setNewAccPhone] = useState<string>('');
  const [newAccInitialBal, setNewAccInitialBal] = useState<string>('');
  const [newAccLimit, setNewAccLimit] = useState<string>('');
  const [newAccNotes, setNewAccNotes] = useState<string>('');

  // Edit Account Modal State
  const [editModal, setEditModal] = useState<{
    isOpen: boolean;
    account: CreditAccount | null;
  }>({
    isOpen: false,
    account: null,
  });
  const [editName, setEditName] = useState<string>('');
  const [editCategory, setEditCategory] = useState<CreditAccountCategory>('customer_khata');
  const [editPhone, setEditPhone] = useState<string>('');
  const [editLimit, setEditLimit] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');

  // Reset confirmation modal
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [toastNotice, setToastNotice] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(null), 3000);
  };

  const toggleExpand = (id: string) => {
    setExpandedAccountIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Filtered accounts based on search & category
  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return creditAccounts.filter((acc) => {
      // Balance filter
      if (balanceFilter === 'outstanding' && acc.currentBalance <= 0) return false;
      if (balanceFilter === 'settled' && acc.currentBalance > 0) return false;

      // Category filter
      if (categoryFilter !== 'all' && acc.category !== categoryFilter) return false;

      // Text search
      if (!q) return true;
      const matchName = acc.name.toLowerCase().includes(q);
      const matchNum = `#${acc.accountNumber}`.includes(q) || String(acc.accountNumber) === q;
      const matchPhone = acc.phone ? acc.phone.includes(q) : false;
      const matchNotes = acc.notes ? acc.notes.toLowerCase().includes(q) : false;
      const matchAmount = acc.currentBalance.toString().includes(q) || formatPKR(acc.currentBalance).toLowerCase().includes(q);
      return matchName || matchNum || matchPhone || matchNotes || matchAmount;
    });
  }, [creditAccounts, searchQuery, categoryFilter, balanceFilter]);

  // Derived Category Counts and Totals
  const summaryStats = useMemo(() => {
    let staffAdvancesTotal = 0;
    let societyMessTotal = 0;
    let customerKhataTotal = 0;
    let outstandingCount = 0;

    creditAccounts.forEach((acc) => {
      if (acc.currentBalance > 0) {
        outstandingCount++;
        if (acc.category === 'staff_advance') staffAdvancesTotal += acc.currentBalance;
        else if (acc.category === 'society_mess') societyMessTotal += acc.currentBalance;
        else customerKhataTotal += acc.currentBalance;
      }
    });

    return {
      staffAdvancesTotal,
      societyMessTotal,
      customerKhataTotal,
      outstandingCount,
      totalCount: creditAccounts.length,
    };
  }, [creditAccounts]);

  const getCategoryLabel = (cat: CreditAccountCategory): string => {
    switch (cat) {
      case 'customer_khata':
        return 'Customer Khata';
      case 'staff_advance':
        return 'Staff Advance';
      case 'society_mess':
        return 'Society / Mess';
      case 'supplier_advance':
        return 'Distributor / Sub-Dealer';
      default:
        return 'Store Credit';
    }
  };

  const getCategoryColor = (cat: CreditAccountCategory): string => {
    switch (cat) {
      case 'customer_khata':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
      case 'staff_advance':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'society_mess':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'supplier_advance':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      default:
        return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  // Open Transaction Modal
  const handleOpenTxModal = (account: CreditAccount, type: 'credit_given' | 'payment_received') => {
    setTxModal({ isOpen: true, account, type });
    setTxAmount('');
    setTxNotes('');
    setTxBillNumber('');
    setSyncToRegisterDrawer(type === 'payment_received');
  };

  // Submit Transaction
  const handleSubmitTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!txModal.account) return;

    const amountNum = parseFloat(txAmount.replace(/,/g, ''));
    if (isNaN(amountNum) || amountNum <= 0) {
      showToast('Please enter a valid amount greater than 0.');
      return;
    }

    addCreditTransaction(
      txModal.account.id,
      {
        date: register.date || new Date().toISOString().split('T')[0],
        type: txModal.type,
        amount: Math.round(amountNum),
        notes: txNotes.trim() || undefined,
        billNumber: txBillNumber.trim() || undefined,
        recordedBy: settings.cashierName || 'Cashier',
      },
      txModal.type === 'payment_received' && syncToRegisterDrawer
    );

    confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    showToast(
      txModal.type === 'credit_given'
        ? `Added ${formatPKR(amountNum)} credit to ${txModal.account.name}`
        : `Recorded ${formatPKR(amountNum)} payment from ${txModal.account.name}${
            syncToRegisterDrawer ? ' & synced into register cash drawer!' : ''
          }`
    );

    setTxModal({ isOpen: false, account: null, type: 'credit_given' });
  };

  // Submit New Account
  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;

    const initBal = parseFloat(newAccInitialBal.replace(/,/g, '')) || 0;
    const limit = parseFloat(newAccLimit.replace(/,/g, '')) || undefined;

    addCreditAccount({
      name: newAccName.trim(),
      category: newAccCategory,
      phone: newAccPhone.trim() || undefined,
      initialBalance: Math.max(0, initBal),
      creditLimit: limit && limit > 0 ? limit : undefined,
      notes: newAccNotes.trim() || undefined,
    });

    confetti({ particleCount: 40, spread: 60 });
    showToast(`Account "${newAccName}" created successfully!`);
    setIsNewAccountModalOpen(false);
    setNewAccName('');
    setNewAccPhone('');
    setNewAccInitialBal('');
    setNewAccLimit('');
    setNewAccNotes('');
  };

  // Open Edit Modal
  const handleOpenEditModal = (account: CreditAccount) => {
    setEditModal({ isOpen: true, account });
    setEditName(account.name);
    setEditCategory(account.category);
    setEditPhone(account.phone || '');
    setEditLimit(account.creditLimit ? String(account.creditLimit) : '');
    setEditNotes(account.notes || '');
  };

  // Submit Edit
  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editModal.account) return;

    const limit = parseFloat(editLimit.replace(/,/g, '')) || undefined;

    updateCreditAccount(editModal.account.id, {
      name: editName.trim() || editModal.account.name,
      category: editCategory,
      phone: editPhone.trim() || undefined,
      creditLimit: limit && limit > 0 ? limit : undefined,
      notes: editNotes.trim() || undefined,
    });

    showToast(`Updated account #${editModal.account.accountNumber} details`);
    setEditModal({ isOpen: false, account: null });
  };

  // Send WhatsApp Statement to Customer
  const handleShareWhatsAppAccount = (account: CreditAccount) => {
    const store = settings.storeName || 'Cash & Carry Store';
    const lines = [
      `*${store.toUpperCase()} - CREDIT KHATA STATEMENT*`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `*Account #${account.accountNumber}:* ${account.name}`,
      account.phone ? `*Contact:* ${account.phone}` : null,
      `*Date:* ${formatDateDisplay(register.date)}`,
      `*Category:* ${getCategoryLabel(account.category)}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `*CURRENT BALANCE OUTSTANDING:* ${formatPKR(account.currentBalance)}`,
      account.creditLimit ? `*Credit Limit:* ${formatPKR(account.creditLimit)}` : null,
      account.notes ? `*Remarks:* ${account.notes}` : null,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `*RECENT TRANSACTIONS:*`,
      ...account.transactions.slice(0, 5).map((t) => {
        const sign = t.type === 'credit_given' ? '(+ Udhar)' : '(- Payment Received)';
        return `• ${t.date} ${sign}: ${formatPKR(t.amount)}${t.billNumber ? ` [Bill #${t.billNumber}]` : ''}${t.notes ? ` - ${t.notes}` : ''}`;
      }),
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `_Generated by Cashier: ${settings.cashierName || 'Muhammad Kamran'}_`,
      `_Please clear outstanding dues at the store cashier counter. Thank you!_`,
    ].filter(Boolean);

    const message = lines.join('\n');
    shareToWhatsAppDirect(message, account.phone);
  };

  // Share Full Credit Sheet WhatsApp Summary
  const handleShareFullSummary = () => {
    const store = settings.storeName || 'Cash & Carry Store';
    const lines = [
      `*${store.toUpperCase()} - ALL 29 CREDIT ACCOUNTS SUMMARY*`,
      `*Date:* ${formatDateDisplay(register.date)}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `*TOTAL OUTSTANDING CREDIT:* ${formatPKR(totalCreditBalance)}`,
      `*Accounts with Balance:* ${summaryStats.outstandingCount} of ${summaryStats.totalCount}`,
      `*Staff Advances:* ${formatPKR(summaryStats.staffAdvancesTotal)}`,
      `*Society & Mess Supply:* ${formatPKR(summaryStats.societyMessTotal)}`,
      `*Customer Khata:* ${formatPKR(summaryStats.customerKhataTotal)}`,
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `*OUTSTANDING BALANCES BREAKDOWN:*`,
      ...creditAccounts
        .filter((a) => a.currentBalance > 0)
        .sort((a, b) => b.currentBalance - a.currentBalance)
        .map((a, i) => `${i + 1}. #${a.accountNumber} ${a.name}: ${formatPKR(a.currentBalance)} (${getCategoryLabel(a.category)})`),
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
      `_Store Cashier Desk Audit Report_`,
    ];

    const message = lines.join('\n');
    shareToWhatsAppDirect(message, settings.phone);
  };

  // Export to Excel / CSV
  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const rows = creditAccounts.map((a) => ({
      Account_No: a.accountNumber,
      Name: a.name,
      Category: getCategoryLabel(a.category),
      Contact_Phone: a.phone || '',
      Current_Balance: a.currentBalance,
      Credit_Limit: a.creditLimit || 'No Limit',
      Notes: a.notes || '',
      Last_Updated: a.lastUpdated,
      Transaction_Count: a.transactions.length,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, 'Credit_29_Accounts');
    XLSX.writeFile(wb, `Store_Credit_29_Accounts_${register.date}.xlsx`);
    showToast('Exported Store Credit Sheet to Excel (.xlsx)!');
  };

  return (
    <div className="space-y-3 pb-8">
      {/* Toast Banner */}
      {toastNotice && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-2xl font-semibold text-xs flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastNotice}</span>
        </div>
      )}

      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-850 border border-indigo-500/40 rounded-2xl p-3.5 sm:p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-xs sm:text-sm font-bold text-white tracking-wide">
                  Store Credit & Advances (29 Accounts)
                </h2>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-bold px-1.5 py-0.2 rounded border border-indigo-500/30">
                  ACTIVE SHEET
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Afzal Shb, Mess khatam, Canal City, Staff Advances, Wholesale Sub-Dealers
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => setIsNewAccountModalOpen(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-md shadow-indigo-900/40 transition active:scale-95"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ New Account</span>
            </button>

            <button
              type="button"
              onClick={handleExportExcel}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg border border-slate-700 transition"
              title="Export to Excel (.xlsx)"
            >
              <Download className="w-4 h-4 text-emerald-400" />
            </button>

            <button
              type="button"
              onClick={handleShareFullSummary}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg border border-slate-700 transition"
              title="Share Credit Summary to WhatsApp"
            >
              <Share2 className="w-4 h-4 text-emerald-400" />
            </button>
          </div>
        </div>

        {/* 4 SUMMARY METRICS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 border-t border-slate-800 text-xs">
          <div className="bg-slate-900/80 p-2.5 rounded-xl border border-indigo-500/30">
            <div className="text-[10px] text-indigo-300 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              <span>Total Credit Out</span>
            </div>
            <div className="text-base sm:text-lg font-black text-white mono-num mt-0.5">
              {formatPKR(totalCreditBalance)}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">
              {summaryStats.outstandingCount} of {summaryStats.totalCount} with dues
            </div>
          </div>

          <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
            <div className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Staff Advances</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-amber-300 mono-num mt-0.5">
              {formatPKR(summaryStats.staffAdvancesTotal)}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">Salaries, fuel & delivery</div>
          </div>

          <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
            <div className="text-[10px] text-emerald-300 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Society & Mess</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-emerald-300 mono-num mt-0.5">
              {formatPKR(summaryStats.societyMessTotal)}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">Hostels & bulk supplies</div>
          </div>

          <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
            <div className="text-[10px] text-indigo-300 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
              <span>Customer Khata</span>
            </div>
            <div className="text-sm sm:text-base font-bold text-indigo-300 mono-num mt-0.5">
              {formatPKR(summaryStats.customerKhataTotal)}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">Monthly grocery accounts</div>
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTER BAR */}
      <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-3 space-y-2.5 shadow-md">
        {/* Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4 text-indigo-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search accounts: Afzal Shb, Mess, Canal City, Advances, #1 to #29..."
            className="w-full bg-slate-900 border border-slate-700 hover:border-slate-600 focus:border-indigo-500 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-500 outline-none transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setBalanceFilter('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
              categoryFilter === 'all' && balanceFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Accounts ({creditAccounts.length})
          </button>

          <button
            type="button"
            onClick={() => setBalanceFilter('outstanding')}
            className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
              balanceFilter === 'outstanding'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-slate-900/60 text-rose-400/80 hover:text-rose-300'
            }`}
          >
            Outstanding Dues ({summaryStats.outstandingCount})
          </button>

          <button
            type="button"
            onClick={() => {
              setCategoryFilter('customer_khata');
              setBalanceFilter('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
              categoryFilter === 'customer_khata'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-900/60 text-indigo-400/80 hover:text-indigo-300'
            }`}
          >
            Customer Khata
          </button>

          <button
            type="button"
            onClick={() => {
              setCategoryFilter('staff_advance');
              setBalanceFilter('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
              categoryFilter === 'staff_advance'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-slate-900/60 text-amber-400/80 hover:text-amber-300'
            }`}
          >
            Staff Advances
          </button>

          <button
            type="button"
            onClick={() => {
              setCategoryFilter('society_mess');
              setBalanceFilter('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
              categoryFilter === 'society_mess'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-900/60 text-emerald-400/80 hover:text-emerald-300'
            }`}
          >
            Mess & Societies
          </button>

          <button
            type="button"
            onClick={() => setBalanceFilter('settled')}
            className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
              balanceFilter === 'settled'
                ? 'bg-teal-600 text-white shadow-sm'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            Settled (Rs. 0)
          </button>
        </div>
      </div>

      {/* ACCOUNT CARDS LIST */}
      {filteredAccounts.length === 0 ? (
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-8 text-center space-y-2">
          <div className="text-2xl">🔍</div>
          <div className="text-xs font-semibold text-slate-300">
            No credit accounts found matching &ldquo;{searchQuery}&rdquo;
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setBalanceFilter('all');
            }}
            className="text-xs text-indigo-400 hover:underline font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAccounts.map((account) => {
            const isExpanded = Boolean(expandedAccountIds[account.id]);
            const isOverLimit = account.creditLimit && account.currentBalance > account.creditLimit;

            return (
              <div
                key={account.id}
                className="bg-slate-800/80 border border-slate-700/70 hover:border-indigo-500/50 rounded-2xl p-3 sm:p-3.5 space-y-2 transition shadow-sm"
              >
                {/* Account Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-black mono-num bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700">
                        #{account.accountNumber}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide truncate">
                        {account.name}
                      </h3>
                      <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded border ${getCategoryColor(account.category)}`}>
                        {getCategoryLabel(account.category)}
                      </span>
                      {isOverLimit && (
                        <span className="text-[9px] bg-rose-500/20 text-rose-300 font-bold px-1.5 py-0.2 rounded border border-rose-500/30">
                          Limit Exceeded!
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-slate-400 flex-wrap">
                      {account.phone && (
                        <a
                          href={`tel:${account.phone}`}
                          className="flex items-center gap-1 hover:text-indigo-300 transition"
                        >
                          <Phone className="w-3 h-3 text-slate-500" />
                          <span>{account.phone}</span>
                        </a>
                      )}
                      {account.notes && (
                        <>
                          <span>•</span>
                          <span className="italic text-slate-400 truncate max-w-xs">&ldquo;{account.notes}&rdquo;</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Current Balance & Action */}
                  <div className="text-right shrink-0">
                    <div className="text-[10px] uppercase font-bold text-slate-400">
                      Balance Due
                    </div>
                    <div
                      className={`text-sm sm:text-base font-black mono-num tracking-tight ${
                        account.currentBalance > 0
                          ? 'text-rose-400'
                          : account.currentBalance === 0
                          ? 'text-emerald-400'
                          : 'text-sky-400'
                      }`}
                    >
                      {formatPKR(account.currentBalance)}
                    </div>
                    {account.creditLimit && (
                      <div className="text-[9px] text-slate-500 font-mono">
                        Limit: {formatPKR(account.creditLimit)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary Action Buttons: Give Credit & Record Payment */}
                <div className="flex items-center justify-between gap-1.5 pt-1.5 border-t border-slate-700/60 flex-wrap">
                  <div className="flex items-center space-x-1.5">
                    {/* GIVE CREDIT */}
                    <button
                      type="button"
                      onClick={() => handleOpenTxModal(account, 'credit_given')}
                      className="bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5 text-rose-400" />
                      <span>+ Give Credit</span>
                    </button>

                    {/* RECORD PAYMENT */}
                    <button
                      type="button"
                      onClick={() => handleOpenTxModal(account, 'payment_received')}
                      className="bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition active:scale-95"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>✓ Record Payment</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-1 text-slate-400">
                    {/* WHATSAPP BILL */}
                    <button
                      type="button"
                      onClick={() => handleShareWhatsAppAccount(account)}
                      className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-700 text-emerald-400 border border-slate-700 transition"
                      title="Send WhatsApp Khata Statement"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>

                    {/* EDIT */}
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(account)}
                      className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                      title="Edit Account Details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {/* TOGGLE EXPAND HISTORY */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(account.id)}
                      className="px-2 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-700 text-indigo-400 border border-slate-700 text-[11px] font-semibold flex items-center gap-1 transition"
                      title="View Transaction Ledger History"
                    >
                      <span>Ledger ({account.transactions.length})</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {/* EXPANDED TRANSACTION LEDGER */}
                {isExpanded && (
                  <div className="bg-slate-900/90 border border-indigo-500/20 rounded-xl p-2.5 space-y-2 pt-2 animate-fade-in text-xs">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-800">
                      <span>Transaction Ledger History</span>
                      <span className="text-slate-500 font-normal">Last Updated: {account.lastUpdated}</span>
                    </div>

                    {account.transactions.length === 0 ? (
                      <div className="text-[11px] text-slate-500 text-center py-2">
                        No transactions recorded yet on this account.
                      </div>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {account.transactions.map((t) => (
                          <div
                            key={t.id}
                            className="bg-slate-950/80 p-2 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-1.5">
                                {t.type === 'credit_given' ? (
                                  <span className="text-rose-400 flex items-center gap-0.5 font-bold text-[11px]">
                                    <ArrowUpRight className="w-3 h-3" /> Credit Given (+ Udhar)
                                  </span>
                                ) : (
                                  <span className="text-emerald-400 flex items-center gap-0.5 font-bold text-[11px]">
                                    <ArrowDownRight className="w-3 h-3" /> Payment Received (- Paid)
                                  </span>
                                )}
                                {t.billNumber && (
                                  <span className="text-[9px] bg-slate-800 text-slate-300 font-mono px-1 rounded">
                                    Bill #{t.billNumber}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 flex items-center gap-2">
                                <span>{t.date} {t.timestamp}</span>
                                {t.notes && <span className="italic truncate">&ldquo;{t.notes}&rdquo;</span>}
                              </div>
                            </div>

                            <div
                              className={`font-bold mono-num text-xs sm:text-sm shrink-0 ml-2 ${
                                t.type === 'credit_given' ? 'text-rose-400' : 'text-emerald-400'
                              }`}
                            >
                              {t.type === 'credit_given' ? '+' : '-'}{formatPKR(t.amount)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* FOOTER ACTIONS: RESET TO 29 ACCOUNTS */}
      <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap text-xs">
        <div className="text-slate-400 text-[11px] flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
          <span>Need to restore standard store accounts list?</span>
        </div>
        <button
          type="button"
          onClick={() => setIsResetConfirmOpen(true)}
          className="text-xs text-indigo-400 hover:text-indigo-300 underline font-semibold transition"
        >
          Reset to Default 29 Accounts
        </button>
      </div>

      {/* TRANSACTION MODAL: ADD CREDIT / RECORD PAYMENT */}
      {txModal.isOpen && txModal.account && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-4 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-white ${
                    txModal.type === 'credit_given' ? 'bg-rose-600' : 'bg-emerald-600'
                  }`}
                >
                  {txModal.type === 'credit_given' ? <Plus className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-white">
                    {txModal.type === 'credit_given' ? 'Give Credit (+ Udhar)' : 'Record Payment (- Paid)'}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Account #{txModal.account.accountNumber} • {txModal.account.name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTxModal({ isOpen: false, account: null, type: 'credit_given' })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitTx} className="space-y-3 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center">
                <span className="text-slate-400">Current Balance:</span>
                <span className="text-sm font-bold mono-num text-rose-400">
                  {formatPKR(txModal.account.currentBalance)}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Amount (PKR) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-mono text-sm outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Bill / Voucher # (Optional)
                </label>
                <input
                  type="text"
                  value={txBillNumber}
                  onChange={(e) => setTxBillNumber(e.target.value)}
                  placeholder="e.g. BIL-409, REC-12"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Description / Remarks (Optional)
                </label>
                <input
                  type="text"
                  value={txNotes}
                  onChange={(e) => setTxNotes(e.target.value)}
                  placeholder="e.g. Rice & Cooking Oil supply, partial cash settled"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              {/* Sync Payment to Active Register Cash Drawer */}
              {txModal.type === 'payment_received' && (
                <label className="flex items-start space-x-2 bg-emerald-950/40 border border-emerald-500/30 p-2.5 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncToRegisterDrawer}
                    onChange={(e) => setSyncToRegisterDrawer(e.target.checked)}
                    className="mt-0.5 rounded text-emerald-600 focus:ring-0"
                  />
                  <div className="text-[11px]">
                    <span className="font-semibold text-emerald-300 block">
                      Add to Today&apos;s Cash Drawer (+ Party Recovery In)
                    </span>
                    <span className="text-slate-400 text-[10px]">
                      Automatically records cash received in the daily store equation so your physical cash reconciles.
                    </span>
                  </div>
                </label>
              )}

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTxModal({ isOpen: false, account: null, type: 'credit_given' })}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex-1 font-bold py-2 rounded-xl text-white shadow-lg transition ${
                    txModal.type === 'credit_given'
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  }`}
                >
                  Confirm & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW ACCOUNT MODAL */}
      {isNewAccountModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-4 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-indigo-400" />
                <span>Create New Credit / Khata Account</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsNewAccountModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Account / Party Name *
                </label>
                <input
                  type="text"
                  required
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  placeholder="e.g. Afzal Shb, Canal City, Mess Account"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Category *
                </label>
                <select
                  value={newAccCategory}
                  onChange={(e) => setNewAccCategory(e.target.value as CreditAccountCategory)}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="customer_khata">Customer Khata (Regular Monthly)</option>
                  <option value="staff_advance">Staff Advance (Salary / Delivery Float)</option>
                  <option value="society_mess">Society / Mess (Hostel, Canteen Bulk)</option>
                  <option value="supplier_advance">Distributor / Sub-Dealer Credit</option>
                  <option value="other">Other Store Balance</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Contact Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={newAccPhone}
                  onChange={(e) => setNewAccPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Opening Balance (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newAccInitialBal}
                    onChange={(e) => setNewAccInitialBal(e.target.value)}
                    placeholder="0"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Credit Limit (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newAccLimit}
                    onChange={(e) => setNewAccLimit(e.target.value)}
                    placeholder="e.g. 50000"
                    className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Remarks / Notes (Optional)
                </label>
                <input
                  type="text"
                  value={newAccNotes}
                  onChange={(e) => setNewAccNotes(e.target.value)}
                  placeholder="e.g. Settles on 5th of every month"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewAccountModalOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 font-bold py-2 rounded-xl text-white shadow-lg transition"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ACCOUNT MODAL */}
      {editModal.isOpen && editModal.account && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-4 space-y-3.5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <Edit2 className="w-4 h-4 text-indigo-400" />
                <span>Edit Account #{editModal.account.accountNumber}</span>
              </h3>
              <button
                type="button"
                onClick={() => setEditModal({ isOpen: false, account: null })}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitEdit} className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Account Name *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as CreditAccountCategory)}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                >
                  <option value="customer_khata">Customer Khata (Regular Monthly)</option>
                  <option value="staff_advance">Staff Advance (Salary / Delivery Float)</option>
                  <option value="society_mess">Society / Mess (Hostel, Canteen Bulk)</option>
                  <option value="supplier_advance">Distributor / Sub-Dealer Credit</option>
                  <option value="other">Other Store Balance</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Credit Limit (PKR)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editLimit}
                  onChange={(e) => setEditLimit(e.target.value)}
                  placeholder="Optional limit"
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white font-mono outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Remarks / Notes
                </label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 focus:border-indigo-500 rounded-xl px-3 py-2 text-white outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete account "${editModal.account?.name}"?`)) {
                      deleteCreditAccount(editModal.account!.id);
                      setEditModal({ isOpen: false, account: null });
                      showToast('Account deleted');
                    }
                  }}
                  className="text-rose-400 hover:text-rose-300 text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditModal({ isOpen: false, account: null })}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-2 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 font-bold px-4 py-2 rounded-xl text-white shadow-lg transition"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-4 space-y-3 shadow-2xl">
            <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Reset to Default 29 Accounts?</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This will reload the pre-configured 29 store accounts (Afzal Shb, Mess khatam, Canal City, Staff Advances, etc.) with default balances.
            </p>
            <div className="flex items-center space-x-2 pt-1">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 rounded-xl text-xs transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCreditAccounts();
                  setIsResetConfirmOpen(false);
                  showToast('Restored standard 29 store credit accounts');
                }}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition shadow-lg"
              >
                Yes, Reset Accounts
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
