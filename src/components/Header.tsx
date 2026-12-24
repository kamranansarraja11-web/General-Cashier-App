import React from 'react';
import {
  RotateCcw,
  Share2,
  Settings,
  History,
  Store,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Camera,
  Download,
  TrendingUp,
  Receipt,
  Users,
  Wallet,
  ArrowUpRight,
} from 'lucide-react';
import { useRegister } from '../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../utils/formatters';
import { usePWAInstall } from '../utils/usePWAInstall';
import { motion } from 'motion/react';

interface HeaderProps {
  onOpenSettings: () => void;
  onOpenReset: () => void;
  onOpenHistory: () => void;
  onOpenShareModal: () => void;
  onOpenScanModal: () => void;
  onOpenInstallModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSettings,
  onOpenReset,
  onOpenHistory,
  onOpenShareModal,
  onOpenScanModal,
  onOpenInstallModal,
}) => {
  const { register, settings, calculations, totalCreditBalance, changeDate, setCurrentTab } = useRegister();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleInstallClick = async () => {
    if (isInstallable) {
      const res = await install();
      if (!res) onOpenInstallModal();
    } else {
      onOpenInstallModal();
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800/80 shadow-lg shadow-black/20">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5">
        {/* Top bar with store name, status and action buttons */}
        <div className="flex items-center justify-between gap-3">
          {/* Brand & Store Name */}
          <div className="flex items-center space-x-3 min-w-0">
            <div className="relative group shrink-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/25 ring-1 ring-white/20 transition-transform group-hover:scale-105">
                <Store className="w-5 h-5 text-white" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900 ring-1 ring-emerald-400/50" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate max-w-[160px] sm:max-w-md">
                  {settings.storeName || 'CASHIER REGISTER'}
                </h1>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-semibold px-2 py-0.5 rounded-md border border-emerald-500/20">
                  PKR
                </span>
                
                {/* Variance indicator */}
                {calculations.variance === 0 ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                    <span className="text-slate-600">·</span>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Balanced</span>
                  </span>
                ) : calculations.variance > 0 ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                    <span className="text-slate-600">·</span>
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Excess (+{formatPKR(calculations.variance)})</span>
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-rose-400">
                    <span className="text-slate-600">·</span>
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Shortage ({formatPKR(calculations.variance)})</span>
                  </span>
                )}
              </div>

              <div className="text-[11px] text-slate-400 font-medium flex items-center gap-2 mt-0.5 truncate">
                <span className="truncate text-slate-300">{settings.branchName || 'Cash & Carry Store Operations'}</span>
                <span className="text-slate-600">/</span>
                <span className="text-slate-300 font-medium">{formatDateDisplay(register.date)}</span>
                <span id="appModeBadge" className={`${isInstalled ? 'inline-flex' : 'hidden'} text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30`}>
                  ✓ ANDROID APP
                </span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
            {/* Install App button */}
            {!isInstalled && (
              <button
                id="btnHeaderInstallApp"
                onClick={handleInstallClick}
                className="hidden xs:flex items-center space-x-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 active:scale-95 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-md shadow-sky-900/30 transition border border-sky-400/30"
                title="Install as Android App (No Browser Needed)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            {/* AI Picture Scan Slip */}
            <button
              onClick={onOpenScanModal}
              className="flex items-center space-x-1.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 active:scale-95 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-md shadow-teal-900/30 border border-teal-400/30 transition"
              title="Get Closing Data by Picture (AI Vision)"
            >
              <Camera className="w-3.5 h-3.5 text-amber-200" />
              <span className="hidden md:inline">Scan Slip</span>
            </button>

            {/* Quick Share Report */}
            <button
              id="btnQuickReport"
              onClick={onOpenShareModal}
              className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white shadow-md shadow-emerald-900/30 transition"
              title="Share WhatsApp & PDF Closing Report"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <div className="h-5 w-[1px] bg-slate-800 mx-0.5 hidden sm:block" />

            {/* Date Quick Selector */}
            <div className="relative">
              <label className="cursor-pointer flex items-center p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700/80 border border-slate-700/60 transition active:scale-95" title="Change Register Date">
                <Calendar className="w-4 h-4" />
                <input
                  type="date"
                  value={register.date}
                  onChange={(e) => e.target.value && changeDate(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
              </label>
            </div>

            {/* History Archive */}
            <button
              onClick={onOpenHistory}
              className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700/80 border border-slate-700/60 active:scale-95 transition"
              title="Saved Registers History"
            >
              <History className="w-4 h-4" />
            </button>

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg bg-slate-800/80 text-slate-300 hover:text-emerald-400 hover:bg-slate-700/80 border border-slate-700/60 active:scale-95 transition"
              title="Store & Cashier Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Reset */}
            <button
              id="btnOpenResetModal"
              onClick={onOpenReset}
              className="p-2 rounded-lg bg-slate-800/80 text-slate-400 hover:text-rose-400 hover:bg-slate-700/80 border border-slate-700/60 active:scale-95 transition"
              title="Reset Register"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 4 MODERN EXECUTIVE KPI CARDS: Cash Sale, Expenses, Credit (29), Closing Cash */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mt-3 pt-2.5 border-t border-slate-800/70">
          {/* Card 1: Cash Sale */}
          <motion.div
            onClick={() => setCurrentTab('tab-all-notes')}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="group relative bg-slate-900/60 hover:bg-slate-800/70 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-2.5 sm:p-3 transition-colors cursor-pointer shadow-sm hover:shadow-md hover:shadow-emerald-950/20 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Cash Sale</span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400 transition-colors" />
            </div>
            <div className="text-base sm:text-lg font-bold text-emerald-400 mono-num mt-1 truncate tracking-tight" id="topPillSale">
              {formatPKR(calculations.cashSaleAmount)}
            </div>
            <div className="text-[10px] text-slate-500 truncate mt-0.5">Physical Counter Sales</div>
          </motion.div>

          {/* Card 2: Expenses */}
          <motion.div
            onClick={() => setCurrentTab('tab-expenses')}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="group relative bg-slate-900/60 hover:bg-slate-800/70 border border-slate-800 hover:border-rose-500/40 rounded-xl p-2.5 sm:p-3 transition-colors cursor-pointer shadow-sm hover:shadow-md hover:shadow-rose-950/20 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <Receipt className="w-3.5 h-3.5 text-rose-400" />
                <span>Store Expenses</span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-rose-400 transition-colors" />
            </div>
            <div className="text-base sm:text-lg font-bold text-rose-400 mono-num mt-1 truncate tracking-tight" id="topPillExp">
              {formatPKR(calculations.expensesTotal)}
            </div>
            <div className="text-[10px] text-slate-500 truncate mt-0.5">
              {register.expenses.length} logged vouchers
            </div>
          </motion.div>

          {/* Card 3: Credit (29) */}
          <motion.div
            onClick={() => setCurrentTab('tab-credit')}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="group relative bg-slate-900/60 hover:bg-slate-800/70 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-2.5 sm:p-3 transition-colors cursor-pointer shadow-sm hover:shadow-md hover:shadow-indigo-950/20 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-indigo-300 font-medium">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span>Credit (29) Khata</span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
            </div>
            <div className="text-base sm:text-lg font-bold text-indigo-400 mono-num mt-1 truncate tracking-tight" id="topPillCredit">
              {formatPKR(totalCreditBalance)}
            </div>
            <div className="text-[10px] text-slate-500 truncate mt-0.5">Customer & staff dues</div>
          </motion.div>

          {/* Card 4: Closing Cash */}
          <motion.div
            onClick={() => setCurrentTab('tab-daily-calc')}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="group relative bg-slate-900/60 hover:bg-slate-800/70 border border-slate-800 hover:border-sky-500/40 rounded-xl p-2.5 sm:p-3 transition-colors cursor-pointer shadow-sm hover:shadow-md hover:shadow-sky-950/20 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <Wallet className="w-3.5 h-3.5 text-sky-400" />
                <span>Closing Drawer Cash</span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-sky-400 transition-colors" />
            </div>
            <div className="text-base sm:text-lg font-bold text-sky-400 mono-num mt-1 truncate tracking-tight" id="topPillNet">
              {formatPKR(calculations.physicalCash)}
            </div>
            <div className="text-[10px] text-slate-500 truncate mt-0.5">Counted currency in hand</div>
          </motion.div>
        </div>
      </div>
    </header>
  );
};
