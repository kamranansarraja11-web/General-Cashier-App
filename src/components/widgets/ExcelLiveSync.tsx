import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  Play,
  Pause,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon,
  HelpCircle,
  FileText,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import {
  fetchAndParseSpreadsheet,
  parseExcelWorkbook,
  downloadExcelTemplate,
  computeDataHash,
  ExcelSyncResult,
} from '../../utils/excelSync';
import { formatPKR } from '../../utils/formatters';

export const ExcelLiveSync: React.FC = () => {
  const { register, setManualSaleOverride, setOpeningBalance, setBankDeposit, setAllNotesCount, applyScannedData } = useRegister();

  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('cashier_excel_open');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  // Spreadsheet URL configuration
  const [sheetUrl, setSheetUrl] = useState<string>(() => {
    return localStorage.getItem('cashier_excel_url') || '';
  });

  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('cashier_excel_auto_sync');
    return saved !== null ? JSON.parse(saved) : false;
  });

  const [syncIntervalSec, setSyncIntervalSec] = useState<number>(() => {
    const saved = localStorage.getItem('cashier_excel_interval');
    return saved ? parseInt(saved, 10) : 10;
  });

  const [syncMode, setSyncMode] = useState<'merge' | 'replace'>('merge');

  // Status and feedback states
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(() => {
    return localStorage.getItem('cashier_excel_last_sync') || null;
  });
  const [lastHash, setLastHash] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [recentUpdates, setRecentUpdates] = useState<string[]>([]);
  const [syncLogs, setSyncLogs] = useState<Array<{ id: string; time: string; text: string; changed: boolean }>>([]);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  // File system handle for auto-watching desktop Excel files (when supported)
  const [watchedFileName, setWatchedFileName] = useState<string | null>(null);
  const fileHandleRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save states to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('cashier_excel_open', JSON.stringify(isOpen));
      localStorage.setItem('cashier_excel_url', sheetUrl);
      localStorage.setItem('cashier_excel_auto_sync', JSON.stringify(autoSyncEnabled));
      localStorage.setItem('cashier_excel_interval', String(syncIntervalSec));
      if (lastSyncTime) localStorage.setItem('cashier_excel_last_sync', lastSyncTime);
    } catch {
      // ignore
    }
  }, [isOpen, sheetUrl, autoSyncEnabled, syncIntervalSec, lastSyncTime]);

  const addLog = (text: string, changed: boolean) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setSyncLogs((prev) => [{ id: `log_${Date.now()}_${Math.random()}`, time: timeStr, text, changed }, ...prev.slice(0, 9)]);
  };

  /**
   * Apply parsed result to active register
   */
  const applySyncResult = useCallback((res: ExcelSyncResult, sourceDesc: string) => {
    const d = res.data;
    const summaries: string[] = [];

    if (d.manualCashSaleOverride !== undefined) {
      setManualSaleOverride(d.manualCashSaleOverride);
      summaries.push(`Sales set to ${formatPKR(d.manualCashSaleOverride)}`);
    }

    if (d.previousCashBalance !== undefined) {
      setOpeningBalance(d.previousCashBalance);
      summaries.push(`Opening Float set to ${formatPKR(d.previousCashBalance)}`);
    }

    if (d.bankDeposit !== undefined) {
      setBankDeposit(d.bankDeposit);
      summaries.push(`Bank Deposit set to ${formatPKR(d.bankDeposit)}`);
    }

    if (d.notesCount) {
      setAllNotesCount(d.notesCount);
      summaries.push('Cash notes & coins updated');
    }

    if ((d.partyEntries && d.partyEntries.length > 0) || (d.expenses && d.expenses.length > 0) || (d.onlinePayments && d.onlinePayments.length > 0)) {
      applyScannedData(
        {
          date: d.date || register.date,
          partyEntries: d.partyEntries,
          expenses: d.expenses,
          onlinePayments: d.onlinePayments,
        },
        undefined,
        res.summary
      );
      if (d.partyEntries && d.partyEntries.length > 0) summaries.push(`${d.partyEntries.length} Ledger entries synced`);
      if (d.expenses && d.expenses.length > 0) summaries.push(`${d.expenses.length} Expenses synced`);
      if (d.onlinePayments && d.onlinePayments.length > 0) summaries.push(`${d.onlinePayments.length} Online payments synced`);
    }

    setRecentUpdates(summaries.length > 0 ? summaries : res.summary);
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastSyncTime(nowStr);
    setStatusMessage({
      type: 'success',
      text: `Auto-synced from ${sourceDesc} at ${nowStr}`,
    });
    addLog(`Updated: ${summaries.join(', ') || 'Register updated'}`, true);
  }, [applyScannedData, register.date, setAllNotesCount, setBankDeposit, setManualSaleOverride, setOpeningBalance]);

  /**
   * Poll spreadsheet URL
   */
  const performUrlSync = useCallback(async (isManualTrigger = false) => {
    if (!sheetUrl.trim()) {
      if (isManualTrigger) {
        setStatusMessage({ type: 'error', text: 'Please enter a Google Sheets or Excel Online link first.' });
      }
      return;
    }

    setIsSyncing(true);
    try {
      const result = await fetchAndParseSpreadsheet(sheetUrl);

      // Check if data actually changed
      if (result.hash === lastHash && !isManualTrigger) {
        // No changes in Excel
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setLastSyncTime(nowStr);
        setIsSyncing(false);
        return;
      }

      setLastHash(result.hash);
      applySyncResult(result, 'Web Spreadsheet');
    } catch (err: any) {
      console.warn('Excel Sync Notice:', err?.message);
      if (isManualTrigger) {
        setStatusMessage({
          type: 'error',
          text: err?.message || 'Failed to sync with spreadsheet. Verify sharing permissions.',
        });
        addLog(`Sync error: ${err?.message || 'Failed to fetch'}`, false);
      }
    } finally {
      setIsSyncing(false);
    }
  }, [applySyncResult, lastHash, sheetUrl]);

  /**
   * Poll local desktop file if handle is present
   */
  const pollWatchedFile = useCallback(async () => {
    if (!fileHandleRef.current) return;
    try {
      const file = await fileHandleRef.current.getFile();
      const buffer = await file.arrayBuffer();
      const result = parseExcelWorkbook(buffer);

      if (result.hash !== lastHash) {
        setLastHash(result.hash);
        applySyncResult(result, `Local File (${file.name})`);
      }
    } catch (e) {
      console.error('File watch error:', e);
    }
  }, [applySyncResult, lastHash]);

  // Interval timer for live auto-sync
  useEffect(() => {
    if (!autoSyncEnabled) return;

    // Run first sync immediately if we have a URL or watched file
    if (sheetUrl.trim()) {
      performUrlSync(false);
    } else if (fileHandleRef.current) {
      pollWatchedFile();
    }

    const timer = setInterval(() => {
      if (sheetUrl.trim()) {
        performUrlSync(false);
      } else if (fileHandleRef.current) {
        pollWatchedFile();
      }
    }, syncIntervalSec * 1000);

    return () => clearInterval(timer);
  }, [autoSyncEnabled, sheetUrl, syncIntervalSec, performUrlSync, pollWatchedFile]);

  // Handle local file selection
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsSyncing(true);
    try {
      const buffer = await file.arrayBuffer();
      const result = parseExcelWorkbook(buffer);
      setWatchedFileName(file.name);
      setLastHash(result.hash);
      applySyncResult(result, `Uploaded File (${file.name})`);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `Failed to parse Excel file: ${err?.message || 'Invalid format'}` });
    } finally {
      setIsSyncing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Watch desktop file via File System Access API (auto-checks whenever saved in Excel)
  const handlePickLocalWatchFile = async () => {
    try {
      if ('showOpenFilePicker' in window) {
        const [handle] = await (window as any).showOpenFilePicker({
          types: [
            {
              description: 'Excel / CSV Spreadsheet',
              accept: {
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
                'application/vnd.ms-excel': ['.xls'],
                'text/csv': ['.csv'],
              },
            },
          ],
        });
        if (handle) {
          fileHandleRef.current = handle;
          const file = await handle.getFile();
          setWatchedFileName(file.name);
          setAutoSyncEnabled(true);
          const buffer = await file.arrayBuffer();
          const result = parseExcelWorkbook(buffer);
          setLastHash(result.hash);
          applySyncResult(result, `Live File (${file.name})`);
          setStatusMessage({
            type: 'success',
            text: `Now watching "${file.name}". Whenever you save in Excel, the app will update!`,
          });
        }
      } else {
        // Fallback to standard input
        fileInputRef.current?.click();
      }
    } catch (e: any) {
      if (e?.name !== 'AbortError') {
        fileInputRef.current?.click();
      }
    }
  };

  const handleDownloadTemplate = () => {
    try {
      downloadExcelTemplate(register.date);
      setStatusMessage({
        type: 'info',
        text: 'Cashier Excel template downloaded! Open in Excel, make changes, and link it.',
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: `Template download failed: ${err?.message}` });
    }
  };

  return (
    <div className="bg-slate-800/90 border border-emerald-500/30 rounded-2xl p-3 sm:p-3.5 shadow-xl transition">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-white tracking-wide">
                Live Excel & Google Sheets Auto-Sync
              </h3>
              {autoSyncEnabled ? (
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.2 rounded border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>Auto-Sync ON ({syncIntervalSec}s)</span>
                </span>
              ) : (
                <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.2 rounded">
                  Manual Mode
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400">
              Edits in your Excel spreadsheet automatically update register sales, float & expenses
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => performUrlSync(true)}
            disabled={isSyncing}
            className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1 shadow transition active:scale-95 disabled:opacity-50"
            title="Sync Now"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="text-[10px] hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="p-1.5 rounded-lg bg-slate-900/80 text-slate-400 hover:text-white border border-slate-700 transition"
            title="Setup Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-1.5 rounded-lg bg-slate-900/80 text-slate-400 hover:text-white border border-slate-700 transition"
            title={isOpen ? 'Collapse Sync Panel' : 'Expand Sync Panel'}
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Setup Guide Accordion */}
      {showHelp && (
        <div className="mt-2.5 bg-slate-900/95 border border-sky-500/30 rounded-xl p-3 text-xs space-y-2 animate-fade-in text-slate-300">
          <div className="flex items-center justify-between font-bold text-sky-400">
            <span>How Live Excel Auto-Sync Works</span>
            <button type="button" onClick={() => setShowHelp(false)} className="text-slate-400 hover:text-white">
              ✕
            </button>
          </div>
          <div className="space-y-1.5 text-[11px] leading-relaxed">
            <p>
              <strong>Method A (Google Sheets / Cloud Excel - Recommended for Live Auto-Sync):</strong>
            </p>
            <ol className="list-decimal list-inside space-y-1 pl-1 text-slate-400">
              <li>Open your Google Sheet or Excel Online spreadsheet.</li>
              <li>In Google Sheets: Click <strong>File &gt; Share &gt; Publish to web</strong> &gt; Select <em>Comma-separated values (.csv)</em>, or simply set sharing to <em>&ldquo;Anyone with link can view&rdquo;</em>.</li>
              <li>Paste the link into the URL field below and toggle <strong>Auto-Sync ON</strong>.</li>
              <li>Whenever anyone edits numbers in the sheet, the app automatically reflects them within seconds!</li>
            </ol>
            <p className="pt-1">
              <strong>Method B (Desktop Excel File):</strong>
            </p>
            <p className="text-slate-400 pl-1">
              Click <strong>&ldquo;Watch Desktop Excel File&rdquo;</strong> and select your <code>.xlsx</code> file. On supported browsers, saving changes in Excel automatically syncs to the app!
            </p>
          </div>
        </div>
      )}

      {isOpen && (
        <div className="mt-3 space-y-3 animate-fade-in">
          {/* Status Message Banner */}
          {statusMessage && (
            <div
              className={`p-2.5 rounded-xl text-xs flex items-center justify-between animate-fade-in ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                  : 'bg-sky-950/60 border border-sky-500/40 text-sky-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                {statusMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />}
                {statusMessage.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />}
                {statusMessage.type === 'info' && <Sparkles className="w-4 h-4 shrink-0 text-sky-400" />}
                <span>{statusMessage.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="text-slate-400 hover:text-white ml-2 text-xs"
              >
                ✕
              </button>
            </div>
          )}

          {/* SPREADSHEET URL INPUT */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-emerald-400" />
                <span>Google Sheets or Excel Online Web Link</span>
              </span>
              {lastSyncTime && (
                <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  <span>Last synced: {lastSyncTime}</span>
                </span>
              )}
            </label>

            <div className="flex items-center space-x-1.5">
              <input
                type="url"
                value={sheetUrl}
                onChange={(e) => setSheetUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/... or OneDrive link"
                className="flex-1 bg-slate-900 border border-slate-700 hover:border-slate-600 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 outline-none transition"
              />

              <button
                type="button"
                onClick={() => performUrlSync(true)}
                disabled={isSyncing || !sheetUrl.trim()}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1 shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Pull</span>
              </button>
            </div>
          </div>

          {/* AUTO-SYNC CONTROLS & TIMING */}
          <div className="bg-slate-900/80 border border-slate-700/60 rounded-xl p-2.5 flex items-center justify-between gap-2 flex-wrap text-xs">
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setAutoSyncEnabled(!autoSyncEnabled)}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition text-xs shadow-sm ${
                  autoSyncEnabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                {autoSyncEnabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoSyncEnabled ? 'Auto-Sync Active' : 'Start Auto-Sync'}</span>
              </button>

              <div className="flex items-center space-x-1 text-[11px] text-slate-400">
                <span>Every:</span>
                <select
                  value={syncIntervalSec}
                  onChange={(e) => setSyncIntervalSec(Number(e.target.value))}
                  className="bg-slate-800 border border-slate-700 rounded-md px-2 py-1 text-white text-[11px] outline-none"
                >
                  <option value={5}>5 sec (Fast)</option>
                  <option value={10}>10 sec (Standard)</option>
                  <option value={30}>30 sec</option>
                  <option value={60}>1 min</option>
                </select>
              </div>
            </div>

            {/* Template Download & File Watch Buttons */}
            <div className="flex items-center space-x-1.5">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg font-semibold text-[11px] flex items-center gap-1 transition"
                title="Download formatted Excel workbook with sample tabs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Template (.xlsx)</span>
              </button>

              <button
                type="button"
                onClick={handlePickLocalWatchFile}
                className="bg-slate-800 hover:bg-slate-700 text-sky-400 border border-sky-500/30 px-2.5 py-1.5 rounded-lg font-semibold text-[11px] flex items-center gap-1 transition"
                title="Select a local Excel file on your computer to watch"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{watchedFileName ? `Watching: ${watchedFileName}` : 'Watch Local Excel'}</span>
              </button>

              {/* Hidden file input fallback */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* RECENT SYNC HIGHLIGHTS */}
          {recentUpdates.length > 0 && (
            <div className="bg-slate-900/60 border border-emerald-500/20 rounded-xl p-2.5 space-y-1 text-xs">
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Last Detected Excel Changes:</span>
              </div>
              <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-0.5">
                {recentUpdates.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </div>
          )}

          {/* SYNC ACTIVITY LOG TAPE */}
          {syncLogs.length > 0 && (
            <div className="space-y-1 pt-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Recent Sync Events</span>
                <span className="text-[9px] text-slate-500 font-normal">Auto-clears on restart</span>
              </div>
              <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                {syncLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between text-[10px] text-slate-400 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800"
                  >
                    <span className="truncate pr-2">{log.text}</span>
                    <span className="text-slate-500 font-mono shrink-0">{log.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
