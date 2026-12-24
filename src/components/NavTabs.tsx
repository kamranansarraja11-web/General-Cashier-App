import React from 'react';
import {
  LayoutDashboard,
  Users,
  Banknote,
  Coins,
  BookOpen,
  Scale,
  Receipt,
  CreditCard,
  Archive,
  Calculator,
  Landmark,
  FileSpreadsheet,
} from 'lucide-react';
import { formatPKR } from '../utils/formatters';
import { useRegister } from '../context/RegisterContext';

import { motion } from 'motion/react';

export const NavTabs: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    calculations,
    register,
    history,
    creditAccounts,
    totalCreditBalance,
    totalBanksAmount,
    bankAmounts,
  } = useRegister();

  const sheet7NotesCount =
    (register.notesCount[5000] || 0) +
    (register.notesCount[1000] || 0) +
    (register.notesCount[500] || 0) +
    (register.notesCount[100] || 0) +
    (register.notesCount[50] || 0) +
    (register.notesCount[20] || 0) +
    (register.notesCount[10] || 0);

  const tabs = [
    {
      id: 'tab-summary',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: calculations.variance !== 0 ? (calculations.variance > 0 ? '+Excess' : '-Short') : undefined,
      badgeColor: calculations.variance > 0 ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300',
    },
    {
      id: 'tab-roznamcha',
      label: 'Roznamcha & Diff',
      icon: Calculator,
      badge:
        calculations.roznamcha.differenceAmount !== 0
          ? formatPKR(calculations.roznamcha.differenceAmount)
          : 'Balanced',
      badgeColor:
        calculations.roznamcha.differenceAmount === 0
          ? 'bg-emerald-500/20 text-emerald-300'
          : calculations.roznamcha.differenceAmount > 0
          ? 'bg-rose-500/20 text-rose-300'
          : 'bg-amber-500/20 text-amber-300',
    },
    {
      id: 'tab-credit',
      label: 'Credit (29)',
      icon: Users,
      badge: totalCreditBalance > 0 ? `${(totalCreditBalance / 1000).toFixed(0)}k` : undefined,
      badgeColor: 'bg-indigo-500/20 text-indigo-300',
      count: creditAccounts.length,
    },
    {
      id: 'tab-major-notes',
      label: '1. Major Notes',
      icon: Banknote,
      count: calculations.majorPieces > 0 ? calculations.majorPieces : undefined,
    },
    {
      id: 'tab-all-notes',
      label: '2. All Notes',
      icon: Coins,
      count: calculations.allNotesPieces > 0 ? calculations.allNotesPieces : undefined,
    },
    {
      id: 'tab-ledger-entries',
      label: '3. Party Ledger',
      icon: BookOpen,
      count: register.partyEntries.length > 0 ? register.partyEntries.length : undefined,
    },
    {
      id: 'tab-daily-calc',
      label: '4. Balance Calc',
      icon: Scale,
      badge: calculations.variance === 0 ? 'Balanced' : 'Check',
      badgeColor: calculations.variance === 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300',
    },
    {
      id: 'tab-expenses',
      label: '5. Expenses',
      icon: Receipt,
      count: register.expenses.length > 0 ? register.expenses.length : undefined,
    },
    {
      id: 'tab-online',
      label: '6. Digital Pay',
      icon: CreditCard,
      count: register.onlinePayments.length > 0 ? register.onlinePayments.length : undefined,
    },
    {
      id: 'tab-denom-sheet',
      label: 'Notes PDF (5k–10)',
      icon: FileSpreadsheet,
      count: sheet7NotesCount > 0 ? sheet7NotesCount : undefined,
      badge: 'PDF',
      badgeColor: 'bg-emerald-500/20 text-emerald-300',
    },
    {
      id: 'tab-banks',
      label: 'Banks',
      icon: Landmark,
      count: bankAmounts.filter((b) => (b.amount || 0) > 0).length || bankAmounts.length,
      badge: totalBanksAmount > 0 ? `${(totalBanksAmount / 1000).toFixed(0)}k` : 'PDF',
      badgeColor: 'bg-sky-500/20 text-sky-300',
    },
    {
      id: 'tab-records',
      label: '7. Records Archive',
      icon: Archive,
      count: history.length > 0 ? history.length : undefined,
    },
  ];

  return (
    <nav className="sticky top-[120px] sm:top-[128px] z-20 bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 py-2 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex space-x-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id || (tab.id === 'tab-records' && currentTab === 'tab-closing-records');
            return (
              <motion.button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                whileTap={{ scale: 0.96 }}
                className={`group relative px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center space-x-2 shrink-0 border ${
                  isActive
                    ? 'text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-950/40'
                    : 'bg-slate-800/60 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-700/50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTabPill"
                    className="absolute inset-0 bg-emerald-500/15 rounded-lg -z-10"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <Icon className={`w-3.5 h-3.5 transition-colors relative z-10 ${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span className="relative z-10">{tab.label}</span>

                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-md font-mono font-medium relative z-10 ${
                      isActive ? 'bg-emerald-500/30 text-emerald-200' : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}

                {tab.badge && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider relative z-10 ${
                      isActive ? 'bg-emerald-500/30 text-emerald-200' : tab.badgeColor
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

