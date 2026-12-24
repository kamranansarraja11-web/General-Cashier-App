import React, { useState, useMemo } from 'react';
import {
  Archive,
  Calendar,
  Search,
  Filter,
  ArrowUpRight,
  Trash2,
  FileText,
  Share2,
  Sparkles,
  Camera,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Eye,
  ChevronDown,
  ChevronUp,
  Download,
  Plus,
  X,
  Database,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';
import { DailyRegisterState } from '../../types/cashier';
import { downloadPDF } from '../../utils/pdfGenerator';
import { generateWhatsAppReportText, shareToWhatsAppDirect } from '../../utils/whatsappGenerator';
import { exportAllHistoryToCSV } from '../../utils/csvExporter';
import { calculateRegisterSummary, buildClosingCalculationSnapshot } from '../../utils/calculations';

interface ClosingRecordsTabProps {
  onOpenScanModal: () => void;
  onOpenReceipt: () => void;
}

export const ClosingRecordsTab: React.FC<ClosingRecordsTabProps> = ({
  onOpenScanModal,
  onOpenReceipt,
}) => {
  const {
    history,
    loadHistoryDay,
    deleteHistoryDay,
    settings,
    saveDayToHistory,
    register,
    exportBackupJSON,
  } = useRegister();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'ai_scanned' | 'manual'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Compute metrics across all archived records using persisted closingSummary snapshots
  const metrics = useMemo(() => {
    let totalSales = 0;
    let totalExpenses = 0;
    let totalCashCounted = 0;
    let aiScannedCount = 0;

    history.forEach((rec) => {
      const snap = rec.closingSummary || buildClosingCalculationSnapshot(rec);
      totalSales += snap.totalSale;
      totalExpenses += snap.totalExpenses;
      totalCashCounted += snap.denominationTotal;
      if (rec.isAiScanned) aiScannedCount++;
    });

    return {
      totalRecords: history.length,
      totalSales,
      totalExpenses,
      totalCashCounted,
      aiScannedCount,
    };
  }, [history]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return history.filter((rec) => {
      // Filter by AI / Manual
      if (filterType === 'ai_scanned' && !rec.isAiScanned) return false;
      if (filterType === 'manual' && rec.isAiScanned) return false;

      // Filter by Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const dateMatch = rec.date.toLowerCase().includes(q);
        const notesMatch = rec.closingNotes?.toLowerCase().includes(q) || false;
        const partyMatch = rec.partyEntries.some((p) => p.partyName.toLowerCase().includes(q));
        const expMatch = rec.expenses.some((e) => e.title.toLowerCase().includes(q));
        return dateMatch || notesMatch || partyMatch || expMatch;
      }

      return true;
    });
  }, [history, filterType, searchQuery]);

  const handleDownloadDayPDF = (rec: DailyRegisterState) => {
    const calc = calculateRegisterSummary(rec);
    downloadPDF(rec, calc, settings);
  };

  const handleShareDayWhatsApp = (rec: DailyRegisterState) => {
    const calc = calculateRegisterSummary(rec);
    const text = generateWhatsAppReportText(rec, calc, settings);
    shareToWhatsAppDirect(text, settings.phone);
  };

  return (
    <div className="space-y-3.5 pb-6">
      {/* Top Header Card */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 shrink-0">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <span>Daily Closing Records</span>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-mono px-2 py-0.5 rounded-full border border-indigo-500/30">
                  {history.length} Saved Records
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Maintained store registers, scanned photo slips, and daily audited closings
              </p>
            </div>
          </div>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {history.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => exportAllHistoryToCSV(filteredRecords, settings)}
                  className="bg-slate-700/80 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow transition border border-slate-600/50"
                  title="Export filtered records to CSV"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={exportBackupJSON}
                  className="bg-slate-700/80 hover:bg-slate-700 active:scale-95 text-slate-200 font-semibold text-xs px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow transition border border-slate-600/50"
                  title="Download complete JSON register backup"
                >
                  <Database className="w-3.5 h-3.5 text-sky-400" />
                  <span className="hidden sm:inline">JSON Backup</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenScanModal}
              className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-900/30 transition border border-emerald-400/30"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Scan Picture (AI)</span>
            </button>
          </div>
        </div>

        {/* Aggregate KPI Strip */}
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-700/60 text-xs">
          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400">Total Archived Sales</div>
            <div className="font-bold text-emerald-400 mono-num text-xs sm:text-sm mt-0.5 truncate">
              {formatPKR(metrics.totalSales)}
            </div>
          </div>

          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400">Total Store Expenses</div>
            <div className="font-bold text-rose-400 mono-num text-xs sm:text-sm mt-0.5 truncate">
              {formatPKR(metrics.totalExpenses)}
            </div>
          </div>

          <div className="bg-slate-900/60 p-2 rounded-xl border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400">AI Picture Scans</div>
            <div className="font-bold text-sky-400 mono-num text-xs sm:text-sm mt-0.5 truncate">
              {metrics.aiScannedCount} / {metrics.totalRecords}
            </div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-2.5 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search date, party, expense..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-1 shrink-0">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              filterType === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            All ({history.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType('ai_scanned')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1 ${
              filterType === 'ai_scanned'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-3 h-3" />
            <span>Scanned ({metrics.aiScannedCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setFilterType('manual')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
              filterType === 'manual'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Manual ({history.length - metrics.aiScannedCount})
          </button>
        </div>
      </div>

      {/* Records List */}
      <div className="space-y-2.5">
        {filteredRecords.length === 0 ? (
          <div className="bg-slate-800/40 border border-dashed border-slate-700 rounded-2xl p-8 text-center space-y-2 text-slate-400 text-xs">
            <Archive className="w-8 h-8 mx-auto text-slate-600" />
            <p className="font-semibold text-slate-300">No daily closing records match your filter.</p>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
              You can archive today&apos;s active register from Dashboard or scan a closing chit photo using the AI camera feature.
            </p>
            <button
              onClick={onOpenScanModal}
              className="mt-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Scan Daily Closing Slip</span>
            </button>
          </div>
        ) : (
          filteredRecords.map((item) => {
            const nc = item.notesCount;
            const summary = calculateRegisterSummary(item);
            const savedSnap = item.closingSummary || buildClosingCalculationSnapshot(item);
            const roz = summary.roznamcha;
            const hasRoznamcha = Boolean(item.roznamcha) || roz.point1LastLedger > 0 || roz.point2GreenPenSale > 0 || savedSnap.credits > 0;
            const isExpanded = expandedId === item.id;

            return (
              <div
                key={item.id}
                className="bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 rounded-2xl p-3.5 transition shadow-sm space-y-2.5"
              >
                {/* Main Row */}
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center space-x-2 flex-wrap">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="text-xs font-bold text-white">
                        {formatDateDisplay(item.date)}
                      </span>

                      {item.isAiScanned ? (
                        <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                          <Camera className="w-2.5 h-2.5" />
                          <span>AI Scanned</span>
                        </span>
                      ) : (
                        <span className="text-[9px] bg-slate-700/80 text-slate-300 font-mono px-1.5 py-0.2 rounded">
                          Manual Register
                        </span>
                      )}

                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full border mono-num ${
                          savedSnap.differenceAmount > 0
                            ? 'bg-red-500/20 text-red-300 border-red-500/50'
                            : savedSnap.differenceAmount === 0
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        Diff: {savedSnap.differenceAmount === 0 ? 'Rs. 0 Balanced' : formatPKR(savedSnap.differenceAmount)}
                      </span>

                      <span className="text-[9px] bg-slate-900 text-slate-400 px-1.5 py-0.2 rounded font-mono">
                        Closed
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center gap-2.5 flex-wrap">
                      <span>Parties: <strong>{item.partyEntries.length}</strong></span>
                      {item.onlinePayments.length > 0 && (
                        <>
                          <span>•</span>
                          <span>Online: <strong>{item.onlinePayments.length}</strong></span>
                        </>
                      )}
                      {item.closingSummary?.calculatedAt && (
                        <>
                          <span>•</span>
                          <span className="text-[10px] text-slate-500">
                            Saved {new Date(item.closingSummary.calculatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Actions Right */}
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="p-1.5 rounded-lg bg-slate-700/80 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                      title={isExpanded ? 'Hide Details' : 'View Details'}
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        loadHistoryDay(item.id);
                        confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center space-x-1 active:scale-95 transition"
                      title="Load this record into active working session"
                    >
                      <span>Load</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(deleteConfirmId === item.id ? null : item.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-700/80 transition"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Saved Daily Calculation Snapshot Grid (Total Sale, Expenses, Credits, Denomination Total, Difference Amount) */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-[11px]">
                  <div className="bg-slate-900/75 border border-slate-700/60 rounded-xl px-2.5 py-1.5">
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Total Sale</div>
                    <div className="font-bold text-emerald-300 mono-num truncate">
                      {formatPKR(savedSnap.totalSale)}
                    </div>
                  </div>
                  <div className="bg-slate-900/75 border border-slate-700/60 rounded-xl px-2.5 py-1.5">
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Total Expenses</div>
                    <div className="font-bold text-rose-400 mono-num truncate">
                      {formatPKR(savedSnap.totalExpenses)}
                    </div>
                  </div>
                  <div className="bg-slate-900/75 border border-slate-700/60 rounded-xl px-2.5 py-1.5">
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Credits (Khatay)</div>
                    <div className="font-bold text-indigo-300 mono-num truncate">
                      {formatPKR(savedSnap.credits)}
                    </div>
                  </div>
                  <div className="bg-slate-900/75 border border-slate-700/60 rounded-xl px-2.5 py-1.5">
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Denomination Total</div>
                    <div className="font-bold text-sky-300 mono-num truncate">
                      {formatPKR(savedSnap.denominationTotal)}
                    </div>
                  </div>
                  <div
                    className={`col-span-2 sm:col-span-1 rounded-xl px-2.5 py-1.5 border ${
                      savedSnap.differenceAmount > 0
                        ? 'bg-red-950/60 border-red-500/60'
                        : savedSnap.differenceAmount === 0
                        ? 'bg-emerald-950/30 border-emerald-500/30'
                        : 'bg-amber-950/30 border-amber-500/40'
                    }`}
                  >
                    <div
                      className={`text-[9px] uppercase font-bold ${
                        savedSnap.differenceAmount > 0 ? 'text-red-300' : 'text-slate-400'
                      }`}
                    >
                      Difference Amount
                    </div>
                    <div
                      className={`font-black mono-num truncate ${
                        savedSnap.differenceAmount > 0
                          ? 'text-red-400'
                          : savedSnap.differenceAmount === 0
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {formatPKR(savedSnap.differenceAmount)}
                    </div>
                  </div>
                </div>

                {/* Delete Confirmation Prompt */}
                {deleteConfirmId === item.id && (
                  <div className="bg-rose-950/60 border border-rose-800 rounded-xl p-2.5 flex items-center justify-between text-xs animate-fade-in">
                    <span className="text-rose-300 font-medium">Delete record for {formatDateDisplay(item.date)}?</span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          deleteHistoryDay(item.id);
                          setDeleteConfirmId(null);
                        }}
                        className="bg-rose-600 hover:bg-rose-500 text-white font-bold px-2 py-1 rounded text-xs"
                      >
                        Yes, Delete
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="bg-slate-800 text-slate-300 px-2 py-1 rounded text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Expanded Details Drawer */}
                {isExpanded && (
                  <div className="pt-2 border-t border-slate-700/60 space-y-3 animate-fade-in text-xs">
                    {/* If AI Scanned, show image preview thumbnail + Highlights */}
                    {item.isAiScanned && (
                      <div className="bg-slate-900/80 border border-emerald-500/30 rounded-xl p-3 flex items-start gap-3 flex-wrap sm:flex-nowrap">
                        {item.scannedImageUrl ? (
                          <div className="relative group shrink-0">
                            <img
                              src={item.scannedImageUrl}
                              alt="Scanned Register Slip"
                              className="w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-lg border border-slate-700 cursor-pointer group-hover:opacity-85"
                              onClick={() => setPreviewImage(item.scannedImageUrl || null)}
                              title="Click to view full photo"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition rounded-lg pointer-events-none">
                              <Eye className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        ) : null}

                        <div className="space-y-1 min-w-0">
                          <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            <span>AI Scanned from Cashier Slip Picture</span>
                          </div>
                          {item.scannedSummaryHighlights && item.scannedSummaryHighlights.length > 0 ? (
                            <ul className="list-disc list-inside text-[11px] text-slate-300 space-y-0.5">
                              {item.scannedSummaryHighlights.map((hl, i) => (
                                <li key={i}>{hl}</li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-[11px] text-slate-400">
                              Extracted accurately via Gemini Vision multimodal model.
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Denominations breakdown mini table */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-2.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                        Cash Drawer Denominations
                      </div>
                      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 text-[11px] text-center">
                        {[5000, 1000, 500, 100, 50, 20, 10, 1].map((val) => {
                          const count = nc[val as keyof typeof nc] || 0;
                          return (
                            <div key={val} className="bg-slate-800/60 rounded p-1">
                              <div className="text-[9px] text-slate-400">Rs {val}</div>
                              <div className="font-bold text-slate-200 mono-num">x{count}</div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between items-center text-[11px] pt-1.5 mt-1.5 border-t border-slate-800">
                        <span className="text-slate-400">Loose Coins: <strong className="text-white mono-num">{formatPKR(nc.coins || 0)}</strong></span>
                        <span className="text-slate-400">Opening Float: <strong className="text-white mono-num">{formatPKR(item.previousCashBalance || 0)}</strong></span>
                        <span className="text-slate-400">Bank Deposit: <strong className="text-sky-400 mono-num">{formatPKR(item.bankDeposit || 0)}</strong></span>
                      </div>
                    </div>

                    {/* Roznamcha Points 1-8 & Difference Amount Summary */}
                    {hasRoznamcha && (
                      <div className="bg-slate-900/75 border border-teal-500/30 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                            Roznamcha Closing Audit (Points 1–8)
                          </span>
                          <span
                            className={`text-[11px] font-extrabold mono-num ${
                              roz.differenceAmount === 0
                                ? 'text-emerald-400'
                                : roz.differenceAmount > 0
                                ? 'text-rose-400'
                                : 'text-amber-400'
                            }`}
                          >
                            Diff (5 − 6 − 7): {formatPKR(roz.differenceAmount)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-slate-400">1. Last Ledger</div>
                            <div className="font-bold text-slate-200 mono-num">{formatPKR(roz.point1LastLedger)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-emerald-400">2. Green Pen Sale</div>
                            <div className="font-bold text-emerald-300 mono-num">{formatPKR(roz.point2GreenPenSale)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-sky-400">3. Total (1+2)</div>
                            <div className="font-bold text-sky-300 mono-num">{formatPKR(roz.point3TotalAvailable)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-amber-400">4/8. Vendors ({item.roznamcha?.vendorPayments?.length || 0})</div>
                            <div className="font-bold text-amber-300 mono-num">{formatPKR(roz.point4VendorPayments)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-teal-400">5. Balance (3−4)</div>
                            <div className="font-bold text-teal-300 mono-num">{formatPKR(roz.point5AfterPayments)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-indigo-400">6. Khatay ({item.roznamcha?.khatayItems?.length || 0})</div>
                            <div className="font-bold text-indigo-300 mono-num">{formatPKR(roz.point6KhatayTotal)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-slate-400">7. Notes Count</div>
                            <div className="font-bold text-white mono-num">{formatPKR(roz.point7DenominationTotal)}</div>
                          </div>
                          <div className="bg-slate-800/70 rounded-lg px-2 py-1">
                            <div className="text-[9px] text-rose-400">5 − 6 − 7 Diff</div>
                            <div
                              className={`font-extrabold mono-num ${
                                roz.differenceAmount === 0
                                  ? 'text-emerald-400'
                                  : roz.differenceAmount > 0
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                              }`}
                            >
                              {formatPKR(roz.differenceAmount)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Closing Notes */}
                    {item.closingNotes && (
                      <div className="bg-slate-900/40 p-2 rounded-lg border border-slate-800 text-[11px] text-slate-400">
                        <strong className="text-slate-300">Notes: </strong> {item.closingNotes}
                      </div>
                    )}

                    {/* Day Export Options */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadDayPDF(item)}
                        className="bg-slate-700/80 hover:bg-slate-700 text-slate-200 text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 transition"
                      >
                        <FileText className="w-3.5 h-3.5 text-rose-400" />
                        <span>Download Day PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShareDayWhatsApp(item)}
                        className="bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 transition"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share on WhatsApp</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Full Photo Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-2xl w-full max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setPreviewImage(null)}
              className="absolute -top-10 right-0 text-white p-2 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={previewImage}
              alt="Closing Register Photo"
              className="max-h-[82vh] w-auto object-contain rounded-xl shadow-2xl border border-slate-700"
            />
            <p className="text-slate-400 text-xs mt-2">
              Original photo attachment for this daily closing record
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
