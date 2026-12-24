import React, { useState, useMemo } from 'react';
import {
  FileText,
  Copy,
  Download,
  Share2,
  Printer,
  Archive,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  Sparkles,
  BarChart3,
  TrendingUp,
  Percent,
  Calendar,
  CalendarRange,
  Clock,
  Filter,
  ChevronDown,
  ChevronUp,
  Camera,
  Eye,
  X,
  Search,
  Receipt,
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  CreditCard,
  Smartphone,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  Legend,
} from 'recharts';
import { useRegister } from '../../context/RegisterContext';
import {
  formatPKR,
  formatDateDisplay,
  getCategoryLabel,
  getPaymentMethodLabel,
} from '../../utils/formatters';
import { generateWhatsAppReportText, shareToWhatsAppDirect } from '../../utils/whatsappGenerator';
import { downloadPDF, sharePDFToWhatsApp } from '../../utils/pdfGenerator';
import { exportRegisterToCSV } from '../../utils/csvExporter';
import { DateRangePicker, TimeframePreset } from '../DateRangePicker';
import { DashboardCalculator } from '../widgets/DashboardCalculator';
import { ExcelLiveSync } from '../widgets/ExcelLiveSync';
import { usePWAInstall } from '../../utils/usePWAInstall';
import { motion, AnimatePresence } from 'motion/react';

const cardContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

const cardItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

interface DashboardTabProps {
  onOpenReceipt: () => void;
  onOpenScanModal?: () => void;
  onOpenInstallModal?: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      name: string;
      amount: number;
      fill: string;
      formatted: string;
    };
  }>;
}

const CustomChartTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 shadow-xl text-xs">
        <div className="text-[11px] font-medium text-slate-300">{data.name}</div>
        <div className="text-sm font-bold mono-num mt-0.5" style={{ color: data.fill }}>
          {data.formatted}
        </div>
      </div>
    );
  }
  return null;
};

interface MultiDayTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    payload: {
      date: string;
      label: string;
      shortLabel: string;
      sales: number;
      expenses: number;
      net: number;
      expenseRatio: string;
    };
  }>;
}

const MultiDayTooltip: React.FC<MultiDayTooltipProps> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900 border border-slate-700/90 rounded-xl p-2.5 shadow-2xl text-xs space-y-1.5 min-w-[190px]">
        <div className="text-[11px] font-bold text-slate-200 border-b border-slate-800 pb-1">
          {data.label}
        </div>
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Cash Sales:
            </span>
            <span className="font-bold text-emerald-400 mono-num">{formatPKR(data.sales)}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400"></span>
              Expenses:
            </span>
            <span className="font-bold text-rose-400 mono-num">{formatPKR(data.expenses)}</span>
          </div>
          <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-800">
            <span className="text-[10px] text-slate-400">Net Inflow:</span>
            <span className="font-bold text-sky-400 mono-num text-[11px]">{formatPKR(data.net)}</span>
          </div>
        </div>
        <div className="text-[9px] text-slate-500 text-right">
          Exp Ratio: <span className="text-rose-400 font-mono font-semibold">{data.expenseRatio}</span>
        </div>
      </div>
    );
  }
  return null;
};

export type DateFilterRange = 'today' | 'week' | '2weeks' | 'month' | 'custom';

export const DashboardTab: React.FC<DashboardTabProps> = ({
  onOpenReceipt,
  onOpenScanModal,
  onOpenInstallModal,
}) => {
  const {
    register,
    settings,
    calculations,
    history,
    creditAccounts,
    totalCreditBalance,
    totalBanksAmount,
    bankAmounts,
    setCurrentTab,
    saveDayToHistory,
    loadDemoData,
  } = useRegister();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handlePwaInstall = async () => {
    if (isInstallable) {
      const res = await install();
      if (!res && onOpenInstallModal) onOpenInstallModal();
    } else if (onOpenInstallModal) {
      onOpenInstallModal();
    }
  };

  const [copySuccess, setCopySuccess] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [archiveSuccess, setArchiveSuccess] = useState(false);
  const [viewScannedPhoto, setViewScannedPhoto] = useState<string | null>(null);

  // Date range filter states
  const [timeframePreset, setTimeframePreset] = useState<TimeframePreset>('7days');
  const [filterStartDate, setFilterStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split('T')[0];
  });
  const [filterEndDate, setFilterEndDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [showHistoryTable, setShowHistoryTable] = useState<boolean>(false);

  // Search query state for header and activity logs
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activityFilter, setActivityFilter] = useState<'all' | 'ledger' | 'expenses' | 'online'>('all');

  const formatTimestamp = (ts?: string) => {
    if (!ts) return '';
    try {
      const d = new Date(ts);
      return isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // Filtered party entries based on search query
  const filteredPartyEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return register.partyEntries;
    return register.partyEntries.filter((p) => {
      const matchName = p.partyName.toLowerCase().includes(q);
      const matchBill = p.billNumber ? p.billNumber.toLowerCase().includes(q) : false;
      const matchNotes = p.notes ? p.notes.toLowerCase().includes(q) : false;
      const matchType = (p.type === 'recovery_in' ? 'recovery in customer received' : 'payment out distributor supplier paid').includes(q);
      const matchAmount = p.amount.toString().includes(q) || formatPKR(p.amount).toLowerCase().includes(q);
      return matchName || matchBill || matchNotes || matchType || matchAmount;
    });
  }, [register.partyEntries, searchQuery]);

  // Filtered expenses based on search query
  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return register.expenses;
    return register.expenses.filter((e) => {
      const matchTitle = e.title.toLowerCase().includes(q);
      const matchPaidTo = e.paidTo ? e.paidTo.toLowerCase().includes(q) : false;
      const matchVoucher = e.voucherNumber ? e.voucherNumber.toLowerCase().includes(q) : false;
      const catLabel = getCategoryLabel(e.category).toLowerCase();
      const matchCategory = catLabel.includes(q) || e.category.toLowerCase().includes(q);
      const matchAmount = e.amount.toString().includes(q) || formatPKR(e.amount).toLowerCase().includes(q);
      return matchTitle || matchPaidTo || matchVoucher || matchCategory || matchAmount;
    });
  }, [register.expenses, searchQuery]);

  // Filtered online payments based on search query
  const filteredOnlinePayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return register.onlinePayments;
    return register.onlinePayments.filter((o) => {
      const matchCustomer = o.customerName ? o.customerName.toLowerCase().includes(q) : false;
      const matchRef = o.referenceNumber ? o.referenceNumber.toLowerCase().includes(q) : false;
      const methodLabel = getPaymentMethodLabel(o.method).toLowerCase();
      const matchMethod = methodLabel.includes(q) || o.method.toLowerCase().includes(q);
      const matchAmount = o.amount.toString().includes(q) || formatPKR(o.amount).toLowerCase().includes(q);
      return matchCustomer || matchRef || matchMethod || matchAmount;
    });
  }, [register.onlinePayments, searchQuery]);

  const totalMatchingResults = filteredPartyEntries.length + filteredExpenses.length + filteredOnlinePayments.length;

  const handleRangeChange = (start: string, end: string, preset: TimeframePreset) => {
    setFilterStartDate(start);
    setFilterEndDate(end);
    setTimeframePreset(preset);
  };

  // Aggregated multi-day overview calculation
  const overviewData = useMemo(() => {
    const recordsMap = new Map<
      string,
      {
        date: string;
        sales: number;
        expenses: number;
        online: number;
        expCount: number;
        partyCount: number;
        isToday: boolean;
        historyId?: string;
      }
    >();

    // 1. History registers
    history.forEach((h) => {
      const nc = h.notesCount;
      const physicalSum =
        (nc[5000] || 0) * 5000 +
        (nc[1000] || 0) * 1000 +
        (nc[500] || 0) * 500 +
        (nc[100] || 0) * 100 +
        (nc[50] || 0) * 50 +
        (nc[20] || 0) * 20 +
        (nc[10] || 0) * 10 +
        (nc[1] || 0) * 1 +
        (nc.coins || 0);

      const sales = h.manualCashSaleOverride !== undefined ? h.manualCashSaleOverride : physicalSum;
      const expenses = h.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
      const online = h.onlinePayments.reduce((sum, o) => sum + (o.amount || 0), 0);

      recordsMap.set(h.date, {
        date: h.date,
        sales,
        expenses,
        online,
        expCount: h.expenses.length,
        partyCount: h.partyEntries.length,
        isToday: false,
        historyId: h.id,
      });
    });

    // 2. Current working session register (overrides if same date)
    recordsMap.set(register.date, {
      date: register.date,
      sales: calculations.cashSaleAmount,
      expenses: calculations.expensesTotal,
      online: calculations.onlinePaymentsTotal,
      expCount: register.expenses.length,
      partyCount: register.partyEntries.length,
      isToday: true,
    });

    // Parse start and end date bounds
    const [sy, sm, sd] = filterStartDate.split('-').map(Number);
    const [ey, em, ed] = filterEndDate.split('-').map(Number);
    let startDateObj = new Date(sy, sm - 1, sd);
    let endDateObj = new Date(ey, em - 1, ed);

    if (startDateObj > endDateObj) {
      const temp = startDateObj;
      startDateObj = endDateObj;
      endDateObj = temp;
    }

    const daysList: Array<{
      date: string;
      label: string;
      shortLabel: string;
      sales: number;
      expenses: number;
      net: number;
      online: number;
      isToday: boolean;
      historyId?: string;
      expCount: number;
      partyCount: number;
      expenseRatio: string;
    }> = [];

    const cur = new Date(startDateObj.getTime());
    let safetyCounter = 60;

    while (cur <= endDateObj && safetyCounter-- > 0) {
      const year = cur.getFullYear();
      const month = String(cur.getMonth() + 1).padStart(2, '0');
      const day = String(cur.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const rec = recordsMap.get(dateStr) || {
        date: dateStr,
        sales: 0,
        expenses: 0,
        online: 0,
        expCount: 0,
        partyCount: 0,
        isToday: dateStr === register.date,
      };

      const net = rec.sales - rec.expenses;
      const expRatio = rec.sales > 0 ? `${((rec.expenses / rec.sales) * 100).toFixed(1)}%` : '0.0%';

      const weekday = cur.toLocaleDateString('en-GB', { weekday: 'short' });
      const dayMonth = cur.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

      daysList.push({
        date: dateStr,
        label: `${dayMonth} (${weekday})`,
        shortLabel: `${cur.getDate()} ${cur.toLocaleDateString('en-GB', { month: 'short' })}`,
        sales: rec.sales,
        expenses: rec.expenses,
        net,
        online: rec.online,
        isToday: rec.isToday,
        historyId: rec.historyId,
        expCount: rec.expCount,
        partyCount: rec.partyCount,
        expenseRatio: expRatio,
      });

      cur.setDate(cur.getDate() + 1);
    }

    const totalSales = daysList.reduce((s, d) => s + d.sales, 0);
    const totalExpenses = daysList.reduce((s, d) => s + d.expenses, 0);
    const totalOnline = daysList.reduce((s, d) => s + d.online, 0);
    const totalTurnover = totalSales + totalOnline;
    const netRetained = totalSales - totalExpenses;
    const avgExpenseRatio = totalSales > 0 ? ((totalExpenses / totalSales) * 100).toFixed(1) : '0.0';
    const avgDailySale = daysList.length > 0 ? Math.round(totalSales / daysList.length) : 0;

    return {
      days: daysList,
      totalSales,
      totalExpenses,
      totalOnline,
      totalTurnover,
      netRetained,
      avgExpenseRatio,
      avgDailySale,
      count: daysList.length,
      isSingleDay: filterStartDate === filterEndDate,
    };
  }, [history, register, calculations, filterStartDate, filterEndDate]);

  // Today single-session comparison data
  const comparisonChartData = [
    {
      name: 'Cash Sales',
      amount: calculations.cashSaleAmount,
      fill: '#10b981', // emerald-500
      formatted: formatPKR(calculations.cashSaleAmount),
    },
    {
      name: 'Expenses',
      amount: calculations.expensesTotal,
      fill: '#f43f5e', // rose-500
      formatted: formatPKR(calculations.expensesTotal),
    },
  ];

  const handleCopyReport = async () => {
    const text = generateWhatsAppReportText(register, calculations, settings);
    try {
      await navigator.clipboard.writeText(text);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2500);
    }
  };

  const handleShareWhatsAppPDF = async () => {
    setShareLoading(true);
    try {
      const shared = await sharePDFToWhatsApp(register, calculations, settings);
      if (shared) {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setShareLoading(false);
    }
  };

  const handleShareWhatsAppDirect = () => {
    const text = generateWhatsAppReportText(register, calculations, settings);
    shareToWhatsAppDirect(text, settings.phone);
  };

  const handleDownloadPDF = () => {
    downloadPDF(register, calculations, settings);
  };

  const handleExportCSV = () => {
    exportRegisterToCSV(register, calculations, settings);
  };

  const handleArchiveDay = () => {
    saveDayToHistory();
    setArchiveSuccess(true);
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => setArchiveSuccess(false), 3000);
  };

  return (
    <motion.div variants={cardContainerVariants} initial="hidden" animate="visible" className="space-y-4 pb-6">
      {/* Toast notifications */}
      {copySuccess && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white px-4 py-2 rounded-xl shadow-2xl font-semibold text-xs flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>WhatsApp Report copied to clipboard! Ready to paste.</span>
        </div>
      )}

      {archiveSuccess && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white px-4 py-2 rounded-xl shadow-2xl font-semibold text-xs flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4" />
          <span>Register for {register.date} closed & archived successfully!</span>
        </div>
      )}

      {/* DASHBOARD TAB HEADER & REAL-TIME SEARCH */}
      <motion.div variants={cardItemVariants} className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-3 sm:p-3.5 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>Register Operations</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="text-slate-300 font-mono text-[10px]">{formatDateDisplay(register.date)}</span>
            </div>
            <h2 className="text-xs sm:text-sm font-bold text-white tracking-wide">
              Store Dashboard & Transaction Search
            </h2>
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 rounded-lg text-slate-300 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
              <span>Ledger: <strong className="text-indigo-300 font-mono">{register.partyEntries.length}</strong></span>
            </span>
            <span className="bg-slate-900/90 border border-slate-700/80 px-2 py-0.5 rounded-lg text-slate-300 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
              <span>Expenses: <strong className="text-rose-300 font-mono">{register.expenses.length}</strong></span>
            </span>
          </div>
        </div>

        {/* Real-time Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4 text-emerald-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recent ledger entries, party, expense logs, vouchers, ref #..."
            className="w-full bg-slate-900/95 border border-slate-700 hover:border-slate-600 focus:border-emerald-500 rounded-xl pl-9 pr-9 py-2 text-xs text-white placeholder-slate-500 outline-none transition shadow-inner"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {searchQuery.trim() && (
          <div className="flex items-center justify-between text-xs text-slate-300 bg-slate-900/80 border border-emerald-500/30 rounded-xl px-3 py-1.5">
            <span className="text-[11px]">
              Found <strong className="text-emerald-400">{totalMatchingResults}</strong> matching results: {' '}
              <span className="text-indigo-300 font-semibold">{filteredPartyEntries.length} ledger</span>,{' '}
              <span className="text-rose-300 font-semibold">{filteredExpenses.length} expenses</span>
              {filteredOnlinePayments.length > 0 && (
                <>, <span className="text-amber-300 font-semibold">{filteredOnlinePayments.length} online</span></>
              )}
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 hover:underline ml-2"
            >
              Clear
            </button>
          </div>
        )}
      </motion.div>

      {/* STANDALONE ANDROID APP INSTALLATION BANNER */}
      {!isInstalled && (
        <motion.div variants={cardItemVariants} id="pwaInstallBanner" className="bg-gradient-to-r from-indigo-950 via-slate-800 to-sky-950 border border-indigo-500/40 rounded-2xl p-3.5 shadow-lg relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-400 shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Use as Standalone Android Software</span>
                  <span className="text-[9px] bg-sky-500/20 text-sky-300 px-1.5 py-0.2 rounded font-semibold border border-sky-500/30">
                    No Browser Needed
                  </span>
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5" id="pwaBannerSubtext">
                  Install directly to your phone&apos;s home screen. Launches in its own dedicated app window with zero URL bars, full screen, and 100% offline access.
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-slate-700/60">
            <button
              id="btnPwaInstallNow"
              type="button"
              onClick={handlePwaInstall}
              className="flex-1 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center space-x-1.5 shadow-md transition border border-sky-400/30"
            >
              <Download className="w-4 h-4" />
              <span>📲 Install App on Phone</span>
            </button>
            <button
              id="btnOpenInstallGuideModal"
              type="button"
              onClick={onOpenInstallModal}
              className="px-3 bg-slate-700/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 rounded-xl border border-slate-600 transition"
            >
              App Guide
            </button>
          </div>
        </motion.div>
      )}

      {/* HERO BALANCE & RECONCILIATION CARD */}
      <motion.div variants={cardItemVariants} className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-900 border border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden ring-1 ring-white/5">
        <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <span>Actual Physical Cash in Drawer</span>
              <span className="text-slate-600">·</span>
              <span className="text-emerald-400 font-mono text-[10px]">Real-Time Verified</span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5">Physical notes & coins counted in cashier till</div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {calculations.variance === 0 ? (
              <span className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold flex items-center gap-1.5 shadow-sm shadow-emerald-950/40">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Drawer Balanced (0.00)</span>
              </span>
            ) : calculations.variance > 0 ? (
              <span className="text-xs px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold flex items-center gap-1.5 shadow-sm shadow-amber-950/40">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>+{formatPKR(calculations.variance)} Excess</span>
              </span>
            ) : (
              <span className="text-xs px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold flex items-center gap-1.5 shadow-sm shadow-rose-950/40">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>{formatPKR(calculations.variance)} Shortage</span>
              </span>
            )}

            <button
              onClick={onOpenReceipt}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 flex items-center gap-1 transition active:scale-95"
              title="View Daily Thermal Slip"
            >
              <Receipt className="w-3.5 h-3.5 text-teal-400" />
              <span>Receipt</span>
            </button>
          </div>
        </div>

        {/* Primary Cash Display */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
          <div className="text-3xl sm:text-5xl font-extrabold text-white mono-num tracking-tight">
            {formatPKR(calculations.physicalCash)}
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-3">
            <span>Expected: <strong className="text-sky-300 mono-num font-semibold">{formatPKR(calculations.theoreticalCash)}</strong></span>
            <span>·</span>
            <span>Turnover: <strong className="text-teal-300 mono-num font-semibold">{formatPKR(calculations.totalTurnover)}</strong></span>
          </div>
        </div>

        {/* Visual Cash Flow Equation Strip */}
        <div className="bg-slate-950/70 rounded-xl p-2.5 border border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-slate-500 font-mono">Formula:</span>
            <span>Float <strong className="text-slate-200 mono-num font-medium">{formatPKR(calculations.openingBalance)}</strong></span>
            <span className="text-emerald-400 font-bold">+</span>
            <span>Sales <strong className="text-emerald-400 mono-num font-medium">{formatPKR(calculations.cashSaleAmount)}</strong></span>
            {calculations.partyRecoveryTotal > 0 && (
              <>
                <span className="text-indigo-400 font-bold">+</span>
                <span>Recv <strong className="text-indigo-300 mono-num font-medium">{formatPKR(calculations.partyRecoveryTotal)}</strong></span>
              </>
            )}
            <span className="text-rose-400 font-bold">-</span>
            <span>Exp <strong className="text-rose-400 mono-num font-medium">{formatPKR(calculations.expensesTotal)}</strong></span>
            {calculations.partyPaymentTotal > 0 && (
              <>
                <span className="text-amber-400 font-bold">-</span>
                <span>Paid <strong className="text-amber-300 mono-num font-medium">{formatPKR(calculations.partyPaymentTotal)}</strong></span>
              </>
            )}
            {calculations.bankDeposit > 0 && (
              <>
                <span className="text-sky-400 font-bold">-</span>
                <span>Bank <strong className="text-sky-300 mono-num font-medium">{formatPKR(calculations.bankDeposit)}</strong></span>
              </>
            )}
            <span className="text-slate-500">=</span>
            <span className="text-sky-300 font-bold font-mono">{formatPKR(calculations.theoreticalCash)}</span>
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              onClick={handleCopyReport}
              className="text-[10px] bg-emerald-900/40 hover:bg-emerald-900/70 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-medium transition"
            >
              Copy Report
            </button>
            <button
              onClick={handleDownloadPDF}
              className="text-[10px] bg-sky-900/40 hover:bg-sky-900/70 text-sky-300 px-2 py-0.5 rounded border border-sky-500/30 font-medium transition"
            >
              PDF
            </button>
          </div>
        </div>
      </motion.div>

      {/* ROZNAMCHA DAILY CLOSING AUDIT (POINTS 1–8) & DIFFERENCE AMOUNT */}
      <motion.div
        variants={cardItemVariants}
        className={`rounded-2xl p-4 shadow-xl border relative overflow-hidden ${
          calculations.roznamcha.differenceAmount === 0
            ? 'bg-gradient-to-br from-slate-900 via-emerald-950/20 to-slate-900 border-emerald-500/35'
            : calculations.roznamcha.differenceAmount > 0
            ? 'bg-gradient-to-br from-slate-900 via-rose-950/30 to-slate-900 border-rose-500/45'
            : 'bg-gradient-to-br from-slate-900 via-amber-950/25 to-slate-900 border-amber-500/40'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1.5 flex-wrap">
              <span>Daily Roznamcha Audit (Points 1–8)</span>
              <span className="text-[9px] bg-teal-500/20 text-teal-200 px-1.5 py-0.2 rounded border border-teal-500/30 font-mono">
                5 − 6 − 7
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              Difference Amount = Point 5 − Point 6 (Khatay) − Point 7 (Notes)
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onOpenScanModal}
              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow transition border border-emerald-400/30"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Upload Closing Picture</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab('tab-roznamcha')}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 active:scale-95 text-teal-300 text-xs font-bold rounded-xl flex items-center gap-1 border border-teal-500/30 transition"
            >
              <span>Open Roznamcha Audit</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2">
            <div className="text-[10px] text-slate-400">1. Last Ledger</div>
            <div className="font-bold text-slate-200 mono-num mt-0.5 truncate">
              {formatPKR(calculations.roznamcha.point1LastLedger)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-emerald-500/30 rounded-xl p-2">
            <div className="text-[10px] text-emerald-400">2. Green Pen</div>
            <div className="font-bold text-emerald-300 mono-num mt-0.5 truncate">
              {formatPKR(calculations.roznamcha.point2GreenPenSale)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-sky-500/30 rounded-xl p-2">
            <div className="text-[10px] text-sky-400">3. Total (1+2)</div>
            <div className="font-bold text-sky-300 mono-num mt-0.5 truncate">
              {formatPKR(calculations.roznamcha.point3TotalAvailable)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-amber-500/30 rounded-xl p-2">
            <div className="text-[10px] text-amber-400">4/8. Vendors</div>
            <div className="font-bold text-amber-300 mono-num mt-0.5 truncate">
              {formatPKR(calculations.roznamcha.point4VendorPayments)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-teal-500/30 rounded-xl p-2">
            <div className="text-[10px] text-teal-400">5. Net (3−4)</div>
            <div className="font-bold text-teal-300 mono-num mt-0.5 truncate">
              {formatPKR(calculations.roznamcha.point5AfterPayments)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-indigo-500/30 rounded-xl p-2">
            <div className="text-[10px] text-indigo-400">6. Khatay</div>
            <div className="font-bold text-indigo-300 mono-num mt-0.5 truncate">
              {formatPKR(calculations.roznamcha.point6KhatayTotal)}
            </div>
          </div>
          <div
            onClick={() => setCurrentTab('tab-roznamcha')}
            className={`col-span-2 sm:col-span-2 lg:col-span-1 rounded-xl p-2 border cursor-pointer transition hover:brightness-110 ${
              calculations.roznamcha.differenceAmount === 0
                ? 'bg-emerald-950/50 border-emerald-500/40'
                : calculations.roznamcha.differenceAmount > 0
                ? 'bg-rose-950/50 border-rose-500/50'
                : 'bg-amber-950/50 border-amber-500/50'
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Difference (5−6−7)
            </div>
            <div
              className={`font-black mono-num text-sm mt-0.5 truncate ${
                calculations.roznamcha.differenceAmount === 0
                  ? 'text-emerald-300'
                  : calculations.roznamcha.differenceAmount > 0
                  ? 'text-rose-300'
                  : 'text-amber-300'
              }`}
            >
              {formatPKR(calculations.roznamcha.differenceAmount)}
            </div>
          </div>
        </div>
      </motion.div>

      {/* RESPONSIVE DUAL-PANE EXECUTIVE WORKSPACE (Desktop 2-Column, Mobile Stacked) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Cashier Control Center (Calculator, Excel Live Sync, Real-time Activity) */}
        <div className="lg:col-span-7 space-y-4">
          {/* CASHIER DESK CALCULATOR WIDGET */}
          <motion.div variants={cardItemVariants}>
            <DashboardCalculator />
          </motion.div>

          {/* LIVE EXCEL & SPREADSHEET SYNC ENGINE */}
          <motion.div variants={cardItemVariants}>
            <ExcelLiveSync />
          </motion.div>

          {/* RECENT LEDGER ENTRIES & EXPENSE LOGS (FILTERED BY SEARCH) */}
          <motion.div variants={cardItemVariants} className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3.5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                    <span>Recent Ledger Entries & Expense Logs</span>
                    {searchQuery.trim() && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-normal border border-emerald-500/30">
                        Filtered ({totalMatchingResults})
                      </span>
                    )}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {searchQuery.trim()
                      ? `Filtering entries matching "${searchQuery}"`
                      : `Recent entries recorded in today's register (${register.partyEntries.length} ledger, ${register.expenses.length} expenses)`}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentTab('tab-ledger-entries')}
                  className="text-[11px] bg-indigo-900/40 hover:bg-indigo-900/70 text-indigo-300 border border-indigo-500/30 px-2 py-1 rounded-lg font-medium transition"
                >
                  + Ledger Entry
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentTab('tab-expenses')}
                  className="text-[11px] bg-rose-900/40 hover:bg-rose-900/70 text-rose-300 border border-rose-500/30 px-2 py-1 rounded-lg font-medium transition"
                >
                  + Expense
                </button>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
              <button
                type="button"
                onClick={() => setActivityFilter('all')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
                  activityFilter === 'all'
                    ? 'bg-slate-700 text-white shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                All Activity ({totalMatchingResults})
              </button>
              <button
                type="button"
                onClick={() => setActivityFilter('ledger')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
                  activityFilter === 'ledger'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-900/60 text-indigo-400/80 hover:text-indigo-300'
                }`}
              >
                Party Ledger ({filteredPartyEntries.length})
              </button>
              <button
                type="button"
                onClick={() => setActivityFilter('expenses')}
                className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
                  activityFilter === 'expenses'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-slate-900/60 text-rose-400/80 hover:text-rose-300'
                }`}
              >
                Expenses ({filteredExpenses.length})
              </button>
              {filteredOnlinePayments.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActivityFilter('online')}
                  className={`px-2.5 py-1 rounded-lg font-semibold whitespace-nowrap transition ${
                    activityFilter === 'online'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'bg-slate-900/60 text-amber-400/80 hover:text-amber-300'
                  }`}
                >
                  Online ({filteredOnlinePayments.length})
                </button>
              )}
            </div>

            {/* Entries Stream */}
            {totalMatchingResults === 0 ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center space-y-1.5">
                <div className="text-sm">🔍</div>
                <div className="text-xs font-semibold text-slate-300">
                  {searchQuery.trim()
                    ? `No ledger entries or expense logs found matching "${searchQuery}"`
                    : 'No ledger entries or expenses recorded yet today.'}
                </div>
                {searchQuery.trim() ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs text-emerald-400 hover:underline pt-1 font-medium"
                  >
                    Clear Search Filter
                  </button>
                ) : (
                  <p className="text-[11px] text-slate-500">
                    Use the tabs above to record party recoveries, payments, and store expense vouchers.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1">
                {/* Party Ledger Entries */}
                {(activityFilter === 'all' || activityFilter === 'ledger') &&
                  filteredPartyEntries.map((party) => (
                    <div
                      key={party.id}
                      className="bg-slate-900/80 border border-slate-700/60 hover:border-slate-600 rounded-xl p-2.5 flex items-center justify-between text-xs transition"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
                            party.type === 'recovery_in'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-amber-500/20 text-amber-400'
                          }`}
                        >
                          {party.type === 'recovery_in' ? '↓' : '↑'}
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-200 truncate flex items-center gap-1.5">
                            <span className="truncate">{party.partyName}</span>
                            {party.billNumber && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                #{party.billNumber}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 truncate">
                            <span
                              className={
                                party.type === 'recovery_in' ? 'text-emerald-400' : 'text-amber-400'
                              }
                            >
                              {party.type === 'recovery_in' ? 'Customer Recovery' : 'Supplier Payment'}
                            </span>
                            {party.notes && (
                              <>
                                <span>•</span>
                                <span className="truncate">{party.notes}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <div
                          className={`font-bold mono-num text-xs sm:text-sm ${
                            party.type === 'recovery_in' ? 'text-emerald-400' : 'text-amber-400'
                          }`}
                        >
                          {party.type === 'recovery_in' ? '+' : '-'}
                          {formatPKR(party.amount)}
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono">
                          {formatTimestamp(party.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}

                {/* Expense Entries */}
                {(activityFilter === 'all' || activityFilter === 'expenses') &&
                  filteredExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="bg-slate-900/80 border border-slate-700/60 hover:border-slate-600 rounded-xl p-2.5 flex items-center justify-between text-xs transition"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 text-xs font-bold">
                          💸
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-200 truncate flex items-center gap-1.5">
                            <span className="truncate">{exp.title}</span>
                            {exp.voucherNumber && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                #{exp.voucherNumber}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 truncate">
                            <span className="text-rose-400/90">{getCategoryLabel(exp.category)}</span>
                            {exp.paidTo && (
                              <>
                                <span>•</span>
                                <span className="truncate">To: {exp.paidTo}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <div className="font-bold mono-num text-xs sm:text-sm text-rose-400">
                          -{formatPKR(exp.amount)}
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono">
                          {formatTimestamp(exp.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}

                {/* Online Payments */}
                {(activityFilter === 'all' || activityFilter === 'online') &&
                  filteredOnlinePayments.map((online) => (
                    <div
                      key={online.id}
                      className="bg-slate-900/80 border border-slate-700/60 hover:border-slate-600 rounded-xl p-2.5 flex items-center justify-between text-xs transition"
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 text-xs font-bold">
                          💳
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-200 truncate flex items-center gap-1.5">
                            <span className="truncate">{online.customerName || 'Online Customer'}</span>
                            {online.referenceNumber && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                #{online.referenceNumber}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 truncate">
                            <span className="text-amber-300">{getPaymentMethodLabel(online.method)}</span>
                            <span>•</span>
                            <span className="text-slate-500 font-mono">Digital Channel</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <div className="font-bold mono-num text-xs sm:text-sm text-amber-400">
                          {formatPKR(online.amount)}
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono">
                          {formatTimestamp(online.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* RIGHT COLUMN: Quick Actions, Task Grid, Sales Analytics & History */}
        <div className="lg:col-span-5 space-y-4">
          {/* AI PICTURE SCAN & DAILY CLOSING RECORDS BANNER */}
          <motion.div
            variants={cardItemVariants}
            className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-indigo-950/50 border border-emerald-500/30 rounded-2xl p-3.5 shadow-lg space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-sky-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide">
                      Get Closing Data by Picture
                    </h3>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.2 rounded border border-emerald-500/30">
                      GEMINI AI
                    </span>
                    {register.isAiScanned && (
                      <span className="text-[9px] bg-teal-500/20 text-teal-300 font-mono px-1.5 py-0.2 rounded">
                        Active Slip Attached
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Snap or upload photo of paper register or handwritten chit
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5 shrink-0">
                {register.scannedImageUrl && (
                  <button
                    type="button"
                    onClick={() => setViewScannedPhoto(register.scannedImageUrl || null)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                    title="View attached photo slip"
                  >
                    <Eye className="w-3.5 h-3.5 text-teal-400" />
                    <span>View</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenScanModal}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-md shadow-emerald-900/40 border border-emerald-400/30 transition"
                >
                  <Camera className="w-3.5 h-3.5 text-amber-300" />
                  <span>Scan Slip</span>
                </button>
              </div>
            </div>

            {/* If register was scanned via AI, show summary pill */}
            {register.isAiScanned && register.scannedSummaryHighlights && register.scannedSummaryHighlights.length > 0 && (
              <div className="bg-slate-900/80 border border-emerald-500/20 rounded-xl p-2.5 text-[11px] text-slate-300 space-y-1">
                <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>Extracted from paper slip photo:</span>
                </div>
                <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                  {register.scannedSummaryHighlights.map((hl, i) => (
                    <li key={i}>{hl}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          {/* TASK TILES QUICK OVERVIEW */}
          <motion.div variants={cardItemVariants} className="grid grid-cols-2 gap-2.5">
            {/* Highlight 1: Fetch Closing Data by Picture (OCR Scanner) */}
            <motion.div
              id="dashTileScan"
              onClick={onOpenScanModal}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-gradient-to-br from-teal-950/80 to-slate-800 border border-teal-500/40 rounded-xl p-3 cursor-pointer hover:border-teal-400 transition task-tile shadow-md group"
              data-jump="tab-scan-photo"
            >
              <div className="flex justify-between items-center text-teal-300 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wide">📷 Scan Slip</span>
                <span className="text-[9px] bg-teal-500/20 px-1.5 py-0.5 rounded font-semibold text-teal-300">AI Vision</span>
              </div>
              <div className="text-sm font-extrabold text-white">Fetch by Picture</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Camera / Slip reader →</div>
            </motion.div>

            {/* Highlight 2: Daily Closing Records History */}
            <motion.div
              id="dashTileArchive"
              onClick={() => setCurrentTab('tab-records')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-gradient-to-br from-sky-950/80 to-slate-800 border border-sky-500/40 rounded-xl p-3 cursor-pointer hover:border-sky-400 transition task-tile shadow-md group"
              data-jump="tab-closing-records"
            >
              <div className="flex justify-between items-center text-sky-300 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wide">🗂️ Closing Archive</span>
                <span className="text-[9px] bg-sky-500/20 px-1.5 py-0.5 rounded font-semibold text-sky-300" id="dashArchiveBadge">
                  {history.length} Saved
                </span>
              </div>
              <div className="text-sm font-extrabold text-sky-300 mono-num" id="dashTileHistory">
                {history.length} Days Logged
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Save & view records →</div>
            </motion.div>

            {/* Highlight 3: Store Credit & Advances (29 Accounts) */}
            <motion.div
              onClick={() => setCurrentTab('tab-credit')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="col-span-2 bg-gradient-to-r from-indigo-950/70 to-slate-800 border border-indigo-500/40 rounded-xl p-3 cursor-pointer hover:border-indigo-400 transition task-tile shadow-md group"
              data-jump="tab-credit"
            >
              <div className="flex justify-between items-center text-indigo-300 mb-1">
                <span className="text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                  Store Credit & Advances (29 Accounts)
                </span>
                <span className="text-xs bg-indigo-500/20 px-2 py-0.5 rounded font-semibold text-indigo-300">Khata</span>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xl font-black text-indigo-300 mono-num" id="dashTileCredit">
                    {formatPKR(totalCreditBalance)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Afzal Shb, Mess khatam, Canal City, Advances...</div>
                </div>
                <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1">Open Ledger →</span>
              </div>
            </motion.div>

            {/* Task 1: Major Notes */}
            <motion.div
              onClick={() => setCurrentTab('tab-major-notes')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 cursor-pointer hover:border-amber-500/50 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-amber-400 transition">
                  1. Major Notes
                </span>
                <span className="text-sm">💵</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-300 mono-num">
                {formatPKR(calculations.majorTotal)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {calculations.majorPieces} items (5k, 1k, 500, Rs. 1)
              </div>
            </motion.div>

            {/* Task 2: All Notes Sale */}
            <motion.div
              onClick={() => setCurrentTab('tab-all-notes')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 cursor-pointer hover:border-emerald-500/50 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-emerald-400 transition">
                  2. All Notes Sale
                </span>
                <span className="text-sm">🔢</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-emerald-400 mono-num">
                {formatPKR(calculations.allNotesTotal)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {calculations.allNotesPieces} notes (5k to 10)
              </div>
            </motion.div>

            {/* Task 3: Party Ledger */}
            <motion.div
              onClick={() => setCurrentTab('tab-ledger-entries')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 cursor-pointer hover:border-indigo-500/50 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-indigo-400 transition">
                  3. Party Ledger
                </span>
                <span className="text-sm">👤</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-indigo-300 mono-num">
                {formatPKR(calculations.partyRecoveryTotal - calculations.partyPaymentTotal)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {register.partyEntries.length} entries (In/Out)
              </div>
            </motion.div>

            {/* Task 4: Equation Check */}
            <motion.div
              onClick={() => setCurrentTab('tab-daily-calc')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 cursor-pointer hover:border-sky-500/50 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-sky-400 transition">
                  4. Equation Check
                </span>
                <span className="text-sm">⚖️</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-sky-300 mono-num">
                {formatPKR(calculations.theoreticalCash)}
              </div>
              <div className={`text-[10px] mt-0.5 font-medium ${
                calculations.variance === 0 ? 'text-emerald-400' : calculations.variance > 0 ? 'text-amber-400' : 'text-rose-400'
              }`}>
                {calculations.variance === 0 ? '✓ Reconciled' : `Diff: ${formatPKR(calculations.variance)}`}
              </div>
            </motion.div>

            {/* Task 5: Store Expenses */}
            <motion.div
              onClick={() => setCurrentTab('tab-expenses')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 cursor-pointer hover:border-rose-500/50 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-rose-400 transition">
                  5. Store Expenses
                </span>
                <span className="text-sm">💸</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-rose-400 mono-num">
                {formatPKR(calculations.expensesTotal)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {register.expenses.length} vouchers recorded
              </div>
            </motion.div>

            {/* Task 6: Online Payments */}
            <motion.div
              onClick={() => setCurrentTab('tab-online')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-3 cursor-pointer hover:border-amber-500/50 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-slate-300 group-hover:text-amber-400 transition">
                  6. Digital Payments
                </span>
                <span className="text-sm">💳</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-amber-300 mono-num">
                {formatPKR(calculations.onlinePaymentsTotal)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {register.onlinePayments.length} digital transactions
              </div>
            </motion.div>

            {/* Task 7: Notes Denom Sheet (5k to 10) & PDF */}
            <motion.div
              onClick={() => setCurrentTab('tab-denom-sheet')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-emerald-500/30 rounded-xl p-3 cursor-pointer hover:border-emerald-400 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-emerald-300 group-hover:text-emerald-200 transition">
                  7. Notes PDF (5k–10)
                </span>
                <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold">PDF</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-emerald-300 mono-num">
                {formatPKR(
                  (register.notesCount[5000] || 0) * 5000 +
                    (register.notesCount[1000] || 0) * 1000 +
                    (register.notesCount[500] || 0) * 500 +
                    (register.notesCount[100] || 0) * 100 +
                    (register.notesCount[50] || 0) * 50 +
                    (register.notesCount[20] || 0) * 20 +
                    (register.notesCount[10] || 0) * 10
                )}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                5000 to 10 Qty Sheet & PDF →
              </div>
            </motion.div>

            {/* Task 8: Banks Amount & PDF */}
            <motion.div
              onClick={() => setCurrentTab('tab-banks')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="bg-slate-800/80 border border-sky-500/30 rounded-xl p-3 cursor-pointer hover:border-sky-400 hover:bg-slate-800 active:scale-[0.98] transition group shadow-sm"
            >
              <div className="flex justify-between items-center text-slate-400 mb-1">
                <span className="text-[11px] font-semibold text-sky-300 group-hover:text-sky-200 transition">
                  8. Bank Amounts
                </span>
                <span className="text-[9px] bg-sky-500/20 text-sky-300 px-1.5 py-0.5 rounded font-bold">PDF</span>
              </div>
              <div className="text-sm sm:text-base font-bold text-sky-300 mono-num">
                {formatPKR(totalBanksAmount)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {bankAmounts.length} Pakistani Banks Report →
              </div>
            </motion.div>
          </motion.div>

          {/* TIMEFRAME DATE RANGE PICKER UI COMPONENT */}
          <motion.div variants={cardItemVariants}>
            <DateRangePicker
              startDate={filterStartDate}
              endDate={filterEndDate}
              selectedPreset={timeframePreset}
              onRangeChange={handleRangeChange}
            />
          </motion.div>

          {/* SUMMARY BAR CHART: EXPENSES VS CASH SALES */}
          <motion.div variants={cardItemVariants} className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3.5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide uppercase flex items-center gap-1.5">
                    <span>Sales vs Expenses</span>
                    <span className="text-[10px] bg-slate-900 border border-slate-700 text-slate-300 font-normal px-1.5 py-0.2 rounded-full">
                      {overviewData.count} {overviewData.count === 1 ? 'day' : 'days'}
                    </span>
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {overviewData.isSingleDay
                      ? `Comparing cash sales against expenses on ${formatDateDisplay(filterStartDate)}`
                      : `Daily breakdown from ${overviewData.days[0]?.shortLabel || ''} to ${overviewData.days[overviewData.days.length - 1]?.shortLabel || ''}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] bg-slate-900 border border-slate-700 px-2 py-0.5 rounded-full text-slate-300 font-mono">
                  Exp Ratio: <strong className="text-rose-400">{overviewData.avgExpenseRatio}%</strong>
                </span>
              </div>
            </div>

            {/* Dynamic Visual Bar Chart */}
            <div className="h-44 sm:h-48 w-full pt-1">
              {overviewData.isSingleDay ? (
                /* Single Day / Session View */
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={comparisonChartData}
                    margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: '#334155' }}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                      axisLine={{ stroke: '#334155' }}
                      tickFormatter={(val: number) => {
                        if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
                        if (val >= 1000) return `${Math.round(val / 1000)}k`;
                        return `${val}`;
                      }}
                    />
                    <Tooltip content={<CustomChartTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.04)' }} />
                    <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={64}>
                      {comparisonChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                /* Multi-Day Grouped Bar View */
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={overviewData.days}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="shortLabel"
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                      axisLine={{ stroke: '#334155' }}
                      interval={overviewData.days.length > 14 ? 2 : 0}
                    />
                    <YAxis
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                      axisLine={{ stroke: '#334155' }}
                      tickFormatter={(val: number) => {
                        if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
                        if (val >= 1000) return `${Math.round(val / 1000)}k`;
                        return `${val}`;
                      }}
                    />
                    <Tooltip content={<MultiDayTooltip />} cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} />
                    <Legend
                      verticalAlign="top"
                      height={24}
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: '11px', paddingBottom: '4px' }}
                      formatter={(val: string) => <span className="text-slate-300 font-medium text-[11px]">{val}</span>}
                    />
                    <Bar dataKey="sales" name="Cash Sales" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Selected Period Metrics Strip */}
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-700/60 text-xs">
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Sales</span>
                </div>
                <div className="font-bold text-emerald-400 mono-num text-xs sm:text-sm mt-0.5 truncate">
                  {formatPKR(overviewData.totalSales)}
                </div>
              </div>

              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  <span>Expenses</span>
                </div>
                <div className="font-bold text-rose-400 mono-num text-xs sm:text-sm mt-0.5 truncate">
                  {formatPKR(overviewData.totalExpenses)}
                </div>
              </div>

              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400">Net Inflow</div>
                <div className="font-bold text-sky-400 mono-num text-xs sm:text-sm mt-0.5 truncate">
                  {formatPKR(overviewData.netRetained)}
                </div>
              </div>
            </div>
          </motion.div>

          {/* HISTORICAL DAILY BREAKDOWN FOR TIMEFRAME */}
          <motion.div variants={cardItemVariants} className="bg-slate-800/80 border border-slate-700/70 rounded-2xl p-3.5 space-y-2.5 shadow-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center text-xs">
                  📋
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-wide uppercase">
                    Timeframe Breakdown
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    Day-by-day records from {formatDateDisplay(filterStartDate)} to {formatDateDisplay(filterEndDate)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowHistoryTable(!showHistoryTable)}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
              >
                <span>{showHistoryTable ? 'Hide' : 'View'}</span>
                {showHistoryTable ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {showHistoryTable && (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 pt-1 border-t border-slate-700/50">
                {overviewData.days.map((day) => (
                  <div
                    key={day.date}
                    className={`p-2 rounded-xl border text-xs flex items-center justify-between transition ${
                      day.isToday
                        ? 'bg-slate-800/90 border-emerald-500/40 shadow-sm'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                        <span>{day.label}</span>
                        {day.isToday && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded font-bold">
                            Current
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>Sales: <strong className="text-emerald-400 mono-num">{formatPKR(day.sales)}</strong></span>
                        <span>•</span>
                        <span>Exp: <strong className="text-rose-400 mono-num">{formatPKR(day.expenses)}</strong></span>
                      </div>
                    </div>

                    <div className="text-right shrink-0 ml-2">
                      <div className="text-[10px] text-slate-400">Net Retained</div>
                      <div className="font-bold text-sky-400 mono-num text-xs sm:text-sm">
                        {formatPKR(day.net)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* WHATSAPP PDF & REPORTS ACTION CARD */}
      <motion.div variants={cardItemVariants} className="bg-gradient-to-br from-slate-800 to-slate-850 border border-emerald-500/30 rounded-xl p-3.5 space-y-2.5 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            WhatsApp & Reports Center
          </h3>
          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-500/30">
            PDF Shareable
          </span>
        </div>

        {/* PRIMARY BUTTON: SHARE PDF FILE DIRECTLY */}
        <button
          onClick={handleShareWhatsAppPDF}
          disabled={shareLoading}
          className="w-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs py-3 px-3 rounded-xl flex items-center justify-center space-x-2 transition active:scale-[0.98] shadow-lg shadow-emerald-900/30 border border-emerald-400/30"
        >
          <Share2 className="w-4 h-4" />
          <span>{shareLoading ? 'Generating PDF...' : 'Share PDF File to WhatsApp'}</span>
          <span className="text-[9px] bg-white/20 text-white font-mono px-1.5 py-0.5 rounded">.PDF</span>
        </button>

        <div className="grid grid-cols-2 gap-2 pt-1">
          {/* COPY WHATSAPP TEXT */}
          <button
            onClick={handleCopyReport}
            className="w-full bg-emerald-700/80 hover:bg-emerald-600 text-white font-semibold text-xs py-2.5 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-md"
          >
            <Copy className="w-4 h-4" />
            <span>Copy WhatsApp Text</span>
          </button>

          {/* EXPORT TO CSV */}
          <button
            onClick={handleExportCSV}
            className="w-full bg-sky-700/80 hover:bg-sky-600 text-white font-semibold text-xs py-2.5 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition active:scale-95 shadow-md"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV / Excel</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {/* DOWNLOAD PDF */}
          <button
            onClick={handleDownloadPDF}
            className="w-full bg-slate-700/80 hover:bg-slate-600 text-slate-200 font-semibold text-xs py-2 px-2.5 rounded-lg flex items-center justify-center space-x-1.5 transition active:scale-95 border border-slate-600"
          >
            <FileText className="w-3.5 h-3.5 text-rose-400" />
            <span>Download PDF</span>
          </button>

          {/* PRINT / VIEW THERMAL SLIP */}
          <button
            onClick={onOpenReceipt}
            className="w-full bg-slate-700/80 hover:bg-slate-600 text-slate-200 font-semibold text-xs py-2 px-2.5 rounded-lg flex items-center justify-center space-x-1.5 transition active:scale-95 border border-slate-600"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            <span>Print Receipt Slip</span>
          </button>
        </div>

        {/* DIRECT WHATSAPP MSG LINK */}
        <button
          onClick={handleShareWhatsAppDirect}
          className="w-full bg-slate-800 hover:bg-slate-750 text-slate-300 font-medium text-[11px] py-1.5 px-2 rounded-lg flex items-center justify-center space-x-1.5 transition border border-slate-700/70"
        >
          <span>💬 Send directly via WhatsApp Web / App link</span>
        </button>
      </motion.div>

      {/* CLOSE DAY & ARCHIVE ACTION */}
      <motion.div variants={cardItemVariants} className="bg-slate-800/80 border border-indigo-500/30 rounded-xl p-3 flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <Archive className="w-3.5 h-3.5 text-indigo-400" />
            <span>Daily Store Close & Archive</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Save snapshot of today&apos;s register to local history ({history.length} saved)
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCurrentTab('tab-records')}
            className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg active:scale-95 transition"
          >
            View All Records
          </button>
          <button
            onClick={handleArchiveDay}
            className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 px-3 py-1.5 rounded-lg text-xs font-semibold text-white shadow-sm transition"
          >
            Close & Save Day
          </button>
        </div>
      </motion.div>

      {/* DEMO DATA QUICK LOAD (HELPFUL FOR NEW CASHIERS OR DEMO) */}
      <motion.div variants={cardItemVariants} className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-2.5 flex items-center justify-between">
        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Need sample values to test the register?</span>
        </div>
        <button
          onClick={loadDemoData}
          className="text-xs text-amber-400 hover:text-amber-300 font-medium underline underline-offset-2"
        >
          Load Sample Day Data
        </button>
      </motion.div>

      {/* GOOGLE CHROME MOBILE APP GUIDE CARD */}
      <motion.div variants={cardItemVariants} className="bg-slate-800/70 border border-slate-700 rounded-xl p-3 text-xs space-y-1.5">
        <div className="flex items-center space-x-2 text-sky-400 font-bold">
          <HelpCircle className="w-4 h-4" />
          <span>How to Install & Open in Google Chrome on Android</span>
        </div>
        <ol className="list-decimal list-inside text-slate-300 space-y-1 text-[11px] leading-relaxed">
          <li>Open <strong>Google Chrome</strong> on your Android mobile phone.</li>
          <li>Tap the address bar and paste or open this web application link.</li>
          <li>Tap the Chrome menu (<strong>3 vertical dots ⋮</strong> at top-right corner).</li>
          <li>Tap <strong>&ldquo;Add to Home screen&rdquo;</strong> (or <em>Install app</em>).</li>
          <li>An icon appears on your home screen so you can open it anytime like a regular mobile app!</li>
        </ol>
      </motion.div>

      {/* Scanned Photo Lightbox */}
      {viewScannedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setViewScannedPhoto(null)}
        >
          <div className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setViewScannedPhoto(null)}
              className="absolute -top-10 right-0 text-white p-2 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={viewScannedPhoto}
              alt="Closing Register Photo"
              className="max-h-[82vh] w-auto object-contain rounded-xl shadow-2xl border border-slate-700"
            />
            <p className="text-slate-400 text-xs mt-2">
              Daily closing paper chit photo extracted via Gemini 4 Hydrogen Vision
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
};
