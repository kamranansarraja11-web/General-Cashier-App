import React, { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  ArrowRight,
  Eye,
  X,
  BookOpen,
  Sparkles,
  RotateCcw,
  Calendar,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';

interface RoznamchaTabProps {
  onOpenScanModal: () => void;
}

export const RoznamchaTab: React.FC<RoznamchaTabProps> = ({ onOpenScanModal }) => {
  const {
    register,
    calculations,
    history,
    totalCreditBalance,
    updateRoznamcha,
    addRoznamchaVendorPayment,
    deleteRoznamchaVendorPayment,
    addRoznamchaKhataItem,
    deleteRoznamchaKhataItem,
    saveDayToHistory,
    startNextDayRoznamcha,
    setCurrentTab,
    changeDate,
  } = useRegister();

  const rozCalc = calculations.roznamcha;
  const rozData = register.roznamcha;

  const [vendorName, setVendorName] = useState('');
  const [vendorAmount, setVendorAmount] = useState('');
  const [khataName, setKhataName] = useState('');
  const [khataAmount, setKhataAmount] = useState('');
  const [showPhotoLightbox, setShowPhotoLightbox] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 2600);
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(vendorAmount);
    if (!vendorName.trim() || isNaN(amt) || amt <= 0) return;
    addRoznamchaVendorPayment({
      vendorName: vendorName.trim(),
      amount: amt,
    });
    setVendorName('');
    setVendorAmount('');
  };

  const handleAddKhata = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(khataAmount);
    if (!khataName.trim() || isNaN(amt) || amt <= 0) return;
    addRoznamchaKhataItem({
      name: khataName.trim(),
      amount: amt,
    });
    setKhataName('');
    setKhataAmount('');
  };

  const handleSaveToday = () => {
    saveDayToHistory();
    confetti({ particleCount: 40, spread: 70, origin: { y: 0.7 } });
    showToast(`Saved register for ${formatDateDisplay(register.date)} to Closing Records.`);
  };

  const handleCarryToNextDay = () => {
    startNextDayRoznamcha();
    confetti({ particleCount: 45, spread: 70, origin: { y: 0.7 } });
    showToast('Today archived! Point 5 carried forward to tomorrow as Point 1.');
  };

  const diff = rozCalc.differenceAmount;

  return (
    <div className="space-y-4 pb-6">
      {/* Top Action Banner */}
      <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  Daily Roznamcha Register (Points 1–8)
                </h2>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded border border-emerald-500/30">
                  Difference Audit
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Upload your everyday closing picture to auto-fill entries 1–8 and check the Difference Amount.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium px-2.5 py-2 rounded-xl flex items-center gap-1.5 transition">
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              <span>{formatDateDisplay(register.date)}</span>
              <input
                type="date"
                value={register.date}
                onChange={(e) => e.target.value && changeDate(e.target.value)}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={onOpenScanModal}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-950/40 border border-emerald-400/30 transition"
            >
              <Camera className="w-4 h-4 text-amber-300" />
              <span>Upload Closing Picture</span>
            </button>
          </div>
        </div>

        {saveToast && (
          <div className="bg-emerald-600/90 text-white text-xs px-3 py-2 rounded-xl flex items-center gap-2 shadow-md">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{saveToast}</span>
          </div>
        )}
      </div>

      {/* HERO DIFFERENCE AMOUNT RESULT CARD */}
      <div
        className={`border-2 rounded-2xl p-4 sm:p-5 shadow-xl transition ${
          diff === 0
            ? 'bg-gradient-to-br from-slate-900 to-emerald-950/60 border-emerald-500/50'
            : diff > 0
            ? 'bg-gradient-to-br from-slate-900 to-rose-950/60 border-rose-500/60'
            : 'bg-gradient-to-br from-slate-900 to-amber-950/60 border-amber-500/60'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            {diff === 0 ? (
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            ) : diff > 0 ? (
              <div className="w-11 h-11 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
            )}

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Difference Amount (Point 5 − Point 6 − Point 7)
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white mt-0.5">
                {diff === 0
                  ? 'Register Perfectly Balanced — No Difference'
                  : diff > 0
                  ? 'Difference Amount to Worry About (Shortage)'
                  : 'Excess Difference Amount Detected'}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {diff === 0
                  ? 'Point 5 matches Khatay (6) + Cash Denominations (7) down to Rs. 0.'
                  : diff > 0
                  ? `After subtracting Khatay (6) and Notes (7) from Point 5, Rs. ${diff.toLocaleString()} is short/missing.`
                  : `Khatay (6) + Notes (7) exceed Point 5 by Rs. ${Math.abs(diff).toLocaleString()}.`}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right bg-slate-950/60 px-4 py-2.5 rounded-xl border border-slate-800/80 shrink-0">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">
              Final Difference Amount
            </span>
            <span
              id="roznamchaDifferenceValue"
              className={`text-2xl sm:text-3xl font-black mono-num ${
                diff === 0 ? 'text-emerald-400' : diff > 0 ? 'text-rose-400' : 'text-amber-400'
              }`}
            >
              {diff === 0 ? 'Rs. 0' : diff > 0 ? formatPKR(diff) : `-${formatPKR(Math.abs(diff))}`}
            </span>
          </div>
        </div>

        {/* Formula Breakdown Strip */}
        <div className="mt-4 pt-3 border-t border-slate-700/60 grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          <div className="bg-slate-950/60 rounded-xl p-2 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">5. Balance (3 − 4)</span>
            <span className="font-bold text-sky-300 mono-num">{formatPKR(rozCalc.point5AfterPayments)}</span>
          </div>
          <div className="bg-slate-950/60 rounded-xl p-2 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">− 6. Khatay Info</span>
            <span className="font-bold text-indigo-300 mono-num">{formatPKR(rozCalc.point6KhatayTotal)}</span>
          </div>
          <div className="bg-slate-950/60 rounded-xl p-2 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">= Expected Cash (5 − 6)</span>
            <span className="font-bold text-slate-200 mono-num">{formatPKR(rozCalc.afterKhatayRemaining)}</span>
          </div>
          <div className="bg-slate-950/60 rounded-xl p-2 border border-slate-800">
            <span className="text-[10px] text-slate-400 block">− 7. Denominations</span>
            <span className="font-bold text-emerald-300 mono-num">{formatPKR(rozCalc.point7DenominationTotal)}</span>
          </div>
          <div className="col-span-2 sm:col-span-1 bg-slate-950/80 rounded-xl p-2 border border-slate-700">
            <span className="text-[10px] text-slate-400 block">= Difference</span>
            <span
              className={`font-black mono-num ${
                diff === 0 ? 'text-emerald-400' : diff > 0 ? 'text-rose-400' : 'text-amber-400'
              }`}
            >
              {formatPKR(diff)}
            </span>
          </div>
        </div>
      </div>

      {/* Attached Photo Slip Banner */}
      {register.scannedImageUrl && (
        <div className="bg-slate-800/80 border border-teal-500/30 rounded-2xl p-3 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <img
              src={register.scannedImageUrl}
              alt="Daily Closing Photo"
              onClick={() => setShowPhotoLightbox(true)}
              className="w-14 h-14 object-cover rounded-xl border border-slate-700 cursor-pointer hover:opacity-85 transition"
            />
            <div>
              <div className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Closing Picture Attached for {formatDateDisplay(register.date)}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tap photo to inspect handwritten numbers side-by-side.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPhotoLightbox(true)}
            className="bg-slate-900 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-slate-700 transition"
          >
            <Eye className="w-3.5 h-3.5 text-teal-400" />
            <span>View Photo</span>
          </button>
        </div>
      )}

      {/* DUAL PANE: RIGHT PAGE SUMMARY (1-7) & LEFT PAGE VENDORS (8) + KHATAY (6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* RIGHT PAGE LEDGER SUMMARY (Points 1 -> 7) */}
        <div className="lg:col-span-6 bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-700/70 pb-2.5">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Right Page — Roznamcha Calculation (1–7)
              </h3>
              <p className="text-[10px] text-slate-400">
                Matches your handwritten register points 1 through 7
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const last = history[0];
                  if (last) {
                    const lastP5 = last.roznamcha?.slipPoint5Balance
                      ?? ((last.roznamcha?.lastClosingLedger || last.previousCashBalance || 0) + (last.roznamcha?.greenPenSale || 0) - (last.roznamcha?.manualVendorPaymentsTotal || 0));
                    updateRoznamcha({ lastClosingLedger: Math.max(0, lastP5) });
                  }
                }}
                className="text-[10px] bg-slate-900 hover:bg-slate-700 text-sky-300 px-2 py-1 rounded-lg border border-slate-700 transition flex items-center gap-1"
                title="Load Point 1 from last saved register"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Pull Prev Day</span>
              </button>
            )}
          </div>

          {/* 1: Last closing ledger amount */}
          <div className="bg-slate-900/70 border border-slate-700/70 rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-md bg-slate-700 text-slate-200 text-[11px] flex items-center justify-center font-mono">1</span>
                <span>Last Closing Ledger Amount</span>
              </div>
              <span className="text-[10px] text-slate-400 block ml-6">سابقہ میزان / Opening ledger balance</span>
            </div>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={rozData?.lastClosingLedger ?? (register.previousCashBalance || '')}
              placeholder="0"
              onChange={(e) => updateRoznamcha({ lastClosingLedger: parseFloat(e.target.value) || 0 })}
              className="w-36 bg-slate-950 border border-slate-700 focus:border-sky-400 rounded-lg px-2.5 py-1.5 text-right text-sm font-bold text-white mono-num outline-none"
            />
          </div>

          {/* 2: Amount written in green pen */}
          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[11px] flex items-center justify-center font-mono">2</span>
                <span>Green Pen Cash Room Sale</span>
              </div>
              <span className="text-[10px] text-emerald-400/80 block ml-6">
                Sale amount taken everyday from cash room
              </span>
            </div>
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={rozData?.greenPenSale ?? (register.manualCashSaleOverride || '')}
              placeholder="0"
              onChange={(e) => updateRoznamcha({ greenPenSale: parseFloat(e.target.value) || 0 })}
              className="w-36 bg-slate-950 border border-emerald-500/50 focus:border-emerald-400 rounded-lg px-2.5 py-1.5 text-right text-sm font-bold text-emerald-300 mono-num outline-none"
            />
          </div>

          {/* 3: 1 + 2 */}
          <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-md bg-sky-600 text-white text-[11px] flex items-center justify-center font-mono">3</span>
                <span>Total (Point 1 + Point 2)</span>
              </div>
              {rozData?.slipPoint3Total !== undefined && rozData.slipPoint3Total !== rozCalc.point3TotalAvailable && (
                <span className="text-[10px] text-amber-400 block ml-6">
                  Handwritten slip showed {formatPKR(rozData.slipPoint3Total)}
                </span>
              )}
            </div>
            <div className="text-base font-black text-sky-300 mono-num">
              {formatPKR(rozCalc.point3TotalAvailable)}
            </div>
          </div>

          {/* 4: Vendor Payments Total (from Point 8) */}
          <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-rose-600 text-white text-[11px] flex items-center justify-center font-mono">4</span>
                  <span>Vendor Payments Total (= Point 8)</span>
                </div>
                <span className="text-[10px] text-slate-400 block ml-6">
                  {rozData?.vendorPayments.length || 0} vendor entries on left page (or enter direct total)
                </span>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={
                  rozData?.manualVendorPaymentsTotal !== undefined
                    ? rozData.manualVendorPaymentsTotal
                    : rozCalc.point4VendorPayments
                }
                onChange={(e) => {
                  const val = e.target.value;
                  updateRoznamcha({
                    manualVendorPaymentsTotal: val === '' ? undefined : parseFloat(val) || 0,
                  });
                }}
                className="w-36 bg-slate-950 border border-rose-500/40 focus:border-rose-400 rounded-lg px-2.5 py-1.5 text-right text-sm font-bold text-rose-300 mono-num outline-none"
              />
            </div>
            {rozData?.manualVendorPaymentsTotal !== undefined && rozData.vendorPayments.length > 0 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => updateRoznamcha({ manualVendorPaymentsTotal: undefined })}
                  className="text-[10px] text-sky-400 hover:underline"
                >
                  Use sum of left-page list ({formatPKR(rozData.vendorPayments.reduce((s, v) => s + v.amount, 0))})
                </button>
              </div>
            )}
          </div>

          {/* 5: 3 - 4 */}
          <div className="bg-indigo-950/30 border border-indigo-500/40 rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[11px] flex items-center justify-center font-mono">5</span>
                <span>Balance After Payments (Point 3 − Point 4)</span>
              </div>
              {rozData?.slipPoint5Balance !== undefined && rozData.slipPoint5Balance !== rozCalc.point5AfterPayments && (
                <span className="text-[10px] text-amber-400 block ml-6">
                  Handwritten slip showed {formatPKR(rozData.slipPoint5Balance)}
                </span>
              )}
            </div>
            <div className="text-base font-black text-indigo-300 mono-num">
              {formatPKR(rozCalc.point5AfterPayments)}
            </div>
          </div>

          {/* 6: Total of Khatay / Credit Info */}
          <div className="bg-slate-900/70 border border-indigo-500/30 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-indigo-500 text-white text-[11px] flex items-center justify-center font-mono">6</span>
                  <span>Total Khatay / Credit Info</span>
                </div>
                <span className="text-[10px] text-slate-400 block ml-6">
                  {rozData?.khatayItems.length || 0} khata items listed
                </span>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={
                  rozData?.manualKhatayTotal !== undefined
                    ? rozData.manualKhatayTotal
                    : rozCalc.point6KhatayTotal
                }
                onChange={(e) => {
                  const val = e.target.value;
                  updateRoznamcha({
                    manualKhatayTotal: val === '' ? undefined : parseFloat(val) || 0,
                  });
                }}
                className="w-36 bg-slate-950 border border-indigo-500/40 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 text-right text-sm font-bold text-indigo-300 mono-num outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 ml-6 flex-wrap">
              <button
                type="button"
                onClick={() => updateRoznamcha({ manualKhatayTotal: totalCreditBalance })}
                className="text-[10px] text-indigo-300 hover:text-indigo-200 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-500/30 transition"
              >
                Sync from Credit (29): {formatPKR(totalCreditBalance)}
              </button>

              {rozData?.manualKhatayTotal !== undefined && rozData.khatayItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => updateRoznamcha({ manualKhatayTotal: undefined })}
                  className="text-[10px] text-sky-400 hover:underline"
                >
                  Use khata list sum ({formatPKR(rozData.khatayItems.reduce((s, k) => s + k.amount, 0))})
                </button>
              )}
            </div>
          </div>

          {/* 7: Total Denomination of Notes Left */}
          <div className="bg-slate-900/70 border border-emerald-500/30 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-emerald-600 text-white text-[11px] flex items-center justify-center font-mono">7</span>
                  <span>Denomination Notes Total Left</span>
                </div>
                <span className="text-[10px] text-slate-400 block ml-6">
                  Drawer notes count = {formatPKR(calculations.allNotesTotal)}
                </span>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={
                  rozData?.manualDenominationTotal !== undefined
                    ? rozData.manualDenominationTotal
                    : rozCalc.point7DenominationTotal
                }
                onChange={(e) => {
                  const val = e.target.value;
                  updateRoznamcha({
                    manualDenominationTotal: val === '' ? undefined : parseFloat(val) || 0,
                  });
                }}
                className="w-36 bg-slate-950 border border-emerald-500/40 focus:border-emerald-400 rounded-lg px-2.5 py-1.5 text-right text-sm font-bold text-emerald-300 mono-num outline-none"
              />
            </div>

            <div className="flex items-center justify-between ml-6">
              <button
                type="button"
                onClick={() => setCurrentTab('tab-all-notes')}
                className="text-[10px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-medium"
              >
                <span>Edit Notes Breakdown (5000–10)</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              {rozData?.manualDenominationTotal !== undefined && (
                <button
                  type="button"
                  onClick={() => updateRoznamcha({ manualDenominationTotal: undefined })}
                  className="text-[10px] text-sky-400 hover:underline"
                >
                  Reset to notes count ({formatPKR(calculations.allNotesTotal)})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* LEFT PAGE VENDOR PAYMENTS (8) & KHATAY ITEMS (6) */}
        <div className="lg:col-span-6 space-y-4">
          {/* POINT 8: LEFT PAGE VENDOR PAYMENTS */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-700/70 pb-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-rose-600 text-white text-[11px] flex items-center justify-center font-mono">8</span>
                  <span>Left Page — Payments Given to Vendors</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5 ml-6">
                  Sum carries directly to Point 4 ({formatPKR(rozCalc.point8VendorTotal)})
                </p>
              </div>
              <span className="text-xs font-black text-rose-400 mono-num">
                {formatPKR(rozData?.vendorPayments.reduce((s, v) => s + v.amount, 0) || 0)}
              </span>
            </div>

            <form onSubmit={handleAddVendor} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={vendorName}
                onChange={(e) => setVendorName(e.target.value)}
                placeholder="Vendor / Payment name (e.g. Rafaqat Sons)"
                className="col-span-7 bg-slate-900 border border-slate-700 focus:border-rose-400 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
              />
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={vendorAmount}
                onChange={(e) => setVendorAmount(e.target.value)}
                placeholder="Amount"
                className="col-span-3 bg-slate-900 border border-slate-700 focus:border-rose-400 rounded-lg px-2 py-1.5 text-xs text-white text-right mono-num placeholder-slate-500 outline-none"
              />
              <button
                type="submit"
                className="col-span-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg flex items-center justify-center transition active:scale-95"
                title="Add Vendor Payment"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {(!rozData?.vendorPayments || rozData.vendorPayments.length === 0) ? (
                <p className="text-[11px] text-slate-500 text-center py-4">
                  No vendor payments added yet. Upload a closing picture or add payments above.
                </p>
              ) : (
                rozData.vendorPayments.map((v, idx) => (
                  <div
                    key={v.id}
                    className="bg-slate-900/70 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      <span className="text-[10px] text-slate-500 font-mono w-5">({v.index || idx + 1})</span>
                      <span className="text-slate-200 font-medium truncate">{v.vendorName}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-rose-300 mono-num">{formatPKR(v.amount)}</span>
                      <button
                        type="button"
                        onClick={() => deleteRoznamchaVendorPayment(v.id)}
                        className="text-slate-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* POINT 6 ITEMIZED KHATAY / CREDIT INFO */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-700/70 pb-2">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-md bg-indigo-500 text-white text-[11px] flex items-center justify-center font-mono">6</span>
                  <span>Khatay / Credit Info Breakdown</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5 ml-6">
                  Itemized credit & expense entries listed on right page
                </p>
              </div>
              <span className="text-xs font-black text-indigo-300 mono-num">
                {formatPKR(rozData?.khatayItems.reduce((s, k) => s + k.amount, 0) || 0)}
              </span>
            </div>

            <form onSubmit={handleAddKhata} className="grid grid-cols-12 gap-2">
              <input
                type="text"
                value={khataName}
                onChange={(e) => setKhataName(e.target.value)}
                placeholder="Khata / Party name (e.g. Canal City)"
                className="col-span-7 bg-slate-900 border border-slate-700 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 outline-none"
              />
              <input
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={khataAmount}
                onChange={(e) => setKhataAmount(e.target.value)}
                placeholder="Amount"
                className="col-span-3 bg-slate-900 border border-slate-700 focus:border-indigo-400 rounded-lg px-2 py-1.5 text-xs text-white text-right mono-num placeholder-slate-500 outline-none"
              />
              <button
                type="submit"
                className="col-span-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center justify-center transition active:scale-95"
                title="Add Khata Item"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {(!rozData?.khatayItems || rozData.khatayItems.length === 0) ? (
                <p className="text-[11px] text-slate-500 text-center py-4">
                  No itemized khatay yet. Scan your closing picture or enter Point 6 total directly.
                </p>
              ) : (
                rozData.khatayItems.map((k, idx) => (
                  <div
                    key={k.id}
                    className="bg-slate-900/70 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      <span className="text-[10px] text-slate-500 font-mono w-5">{idx + 1}.</span>
                      <span className="text-slate-200 font-medium truncate">{k.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-bold text-indigo-300 mono-num">{formatPKR(k.amount)}</span>
                      <button
                        type="button"
                        onClick={() => deleteRoznamchaKhataItem(k.id)}
                        className="text-slate-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SAVE & NEXT DAY BAR */}
      <div className="bg-slate-800/90 border border-indigo-500/30 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap shadow-lg">
        <div>
          <div className="text-xs font-bold text-white">Save Daily Register & Difference Audit</div>
          <div className="text-[11px] text-slate-400">
            Archives Points 1–8, Difference Amount ({formatPKR(diff)}), and attached picture into Closing Records.
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleSaveToday}
            className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Today&apos;s Register</span>
          </button>

          <button
            type="button"
            onClick={handleCarryToNextDay}
            className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition"
          >
            <span>Save &amp; Start Tomorrow (Carry Point 5 → 1)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Photo Lightbox */}
      {showPhotoLightbox && register.scannedImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowPhotoLightbox(false)}
        >
          <div className="relative max-w-3xl w-full max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setShowPhotoLightbox(false)}
              className="absolute -top-10 right-0 text-white p-2 rounded-full hover:bg-slate-800 transition"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={register.scannedImageUrl}
              alt="Closing Register Photo"
              className="max-h-[82vh] w-auto object-contain rounded-xl shadow-2xl border border-slate-700"
            />
          </div>
        </div>
      )}
    </div>
  );
};
