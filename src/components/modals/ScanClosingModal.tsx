import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Upload,
  X,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  RotateCw,
  Eye,
  Archive,
  ArrowRight,
  TrendingUp,
  Receipt,
  Layers,
  HelpCircle,
  Clock,
  Loader2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';
import { generateCanvasSlip } from '../../utils/sampleSlips';
import {
  DailyRegisterState,
  ExpenseCategory,
  PartyTransactionType,
  RoznamchaClosingData,
} from '../../types/cashier';

interface ScanClosingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToRecords?: () => void;
  onNavigateToRoznamcha?: () => void;
}

interface ExtractedRoznamcha {
  lastClosingLedger?: number;
  greenPenSale?: number;
  point3Total?: number;
  vendorPaymentsTotal?: number;
  point5Balance?: number;
  khatayTotal?: number;
  denominationTotal?: number;
  baqayaAmount?: number;
  vendorPayments?: Array<{
    index?: number;
    vendorName: string;
    amount: number;
  }>;
  khatayItems?: Array<{
    name: string;
    amount: number;
  }>;
}

interface ExtractedData {
  date?: string;
  storeName?: string;
  cashierName?: string;
  previousCashBalance?: number;
  manualCashSaleOverride?: number;
  bankDeposit?: number;
  roznamcha?: ExtractedRoznamcha;
  notesCount?: {
    5000?: number;
    1000?: number;
    500?: number;
    100?: number;
    50?: number;
    20?: number;
    10?: number;
    1?: number;
    coins?: number;
  };
  expenses?: Array<{
    title: string;
    category?: ExpenseCategory;
    amount: number;
    paidTo?: string;
    voucherNumber?: string;
  }>;
  partyEntries?: Array<{
    partyName: string;
    type: PartyTransactionType;
    amount: number;
    billNumber?: string;
    notes?: string;
  }>;
  onlinePayments?: Array<{
    customerName?: string;
    method?: any;
    amount: number;
    referenceNumber?: string;
  }>;
  closingNotes?: string;
  summaryHighlights?: string[];
}

export const ScanClosingModal: React.FC<ScanClosingModalProps> = ({
  isOpen,
  onClose,
  onNavigateToRecords,
  onNavigateToRoznamcha,
}) => {
  const { applyScannedData, saveScannedToHistory, settings } = useRegister();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStepText, setScanStepText] = useState<string>('');
  const [scanError, setScanError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [showFullImage, setShowFullImage] = useState<boolean>(false);
  const [appliedSuccess, setAppliedSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      // Reset state on close
      setSelectedImage(null);
      setExtractedData(null);
      setScanError(null);
      setIsScanning(false);
      setAppliedSuccess(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setScanError('Please select a valid image file (JPEG, PNG, WEBP).');
      return;
    }

    setFileName(file.name);
    setMimeType(file.type);
    setScanError(null);
    setExtractedData(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setSelectedImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setFileName(file.name);
      setMimeType(file.type);
      setScanError(null);
      setExtractedData(null);

      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLoadSample = (type: 'chit' | 'thermal' | 'handwritten', label: string) => {
    const sampleBase64 = generateCanvasSlip(type);
    if (sampleBase64) {
      setSelectedImage(sampleBase64);
      setMimeType('image/jpeg');
      setFileName(`Sample_${label.replace(/\s+/g, '_')}.jpg`);
      setScanError(null);
      setExtractedData(null);
    }
  };

  const handleLoadRoznamchaSample = async () => {
    try {
      const resp = await fetch('/assets/aistudio/Picsart_26-11-14_23-17-36-185_621ba15f.png');
      const blob = await resp.blob();
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setMimeType(blob.type || 'image/png');
        setFileName('Sample_Roznamcha_Register_Page.png');
        setScanError(null);
        setExtractedData(null);
      };
      reader.readAsDataURL(blob);
    } catch {
      setScanError('Could not load sample Roznamcha photo.');
    }
  };

  const runAiExtraction = async () => {
    if (!selectedImage) return;

    setIsScanning(true);
    setScanError(null);

    // Dynamic scanning progress steps
    setScanStepText('Analyzing photo clarity & text orientation...');
    const stepTimer1 = setTimeout(() => {
      setScanStepText('Scanning Pakistani currency denominations (Rs. 5,000 to Rs. 1)...');
    }, 1200);

    const stepTimer2 = setTimeout(() => {
      setScanStepText('Extracting store expenses vouchers, party ledger entries & balance...');
    }, 2500);

    try {
      const response = await fetch('/api/ai/scan-closing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: selectedImage,
          mimeType: mimeType || 'image/jpeg',
        }),
      });

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      const resJson = await response.json();

      if (!response.ok || !resJson.success) {
        throw new Error(resJson.error || 'Failed to extract closing register data from picture.');
      }

      setExtractedData(resJson.data);
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    } catch (err: any) {
      console.error('Scan error:', err);
      setScanError(err.message || 'Error processing register image. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  // Calculate total cash extracted
  const computedCountedCash = extractedData?.notesCount
    ? (extractedData.notesCount[5000] || 0) * 5000 +
      (extractedData.notesCount[1000] || 0) * 1000 +
      (extractedData.notesCount[500] || 0) * 500 +
      (extractedData.notesCount[100] || 0) * 100 +
      (extractedData.notesCount[50] || 0) * 50 +
      (extractedData.notesCount[20] || 0) * 20 +
      (extractedData.notesCount[10] || 0) * 10 +
      (extractedData.notesCount[1] || 0) * 1 +
      (extractedData.notesCount.coins || 0)
    : 0;

  const computedExpensesTotal = extractedData?.expenses
    ? extractedData.expenses.reduce((s, e) => s + (e.amount || 0), 0)
    : 0;

  // Live Roznamcha calculations for extracted slip preview
  const rozSlip = extractedData?.roznamcha;
  const rozP1 = rozSlip?.lastClosingLedger ?? extractedData?.previousCashBalance ?? 0;
  const rozP2 = rozSlip?.greenPenSale ?? extractedData?.manualCashSaleOverride ?? 0;
  const rozP3 = rozP1 + rozP2;
  const vendorListSum = (rozSlip?.vendorPayments || []).reduce((s, v) => s + (v.amount || 0), 0);
  const rozP4 = rozSlip?.vendorPaymentsTotal ?? vendorListSum;
  const rozP5 = rozP3 - rozP4;
  const khataListSum = (rozSlip?.khatayItems || []).reduce((s, k) => s + (k.amount || 0), 0);
  const rozP6 = rozSlip?.khatayTotal ?? khataListSum;
  const rozP7 = rozSlip?.denominationTotal ?? computedCountedCash;
  const rozAfterKhata = rozP5 - rozP6;
  const rozDiff = rozAfterKhata - rozP7;

  const updateExtractedRoznamchaField = (field: keyof ExtractedRoznamcha, val: number) => {
    setExtractedData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        roznamcha: {
          ...(prev.roznamcha || {}),
          [field]: val,
        },
      };
    });
  };

  const buildRoznamchaPayload = (): RoznamchaClosingData | undefined => {
    if (!extractedData) return undefined;
    const vendorItems = (rozSlip?.vendorPayments || []).map((v, idx) => ({
      id: `rv_scan_${Date.now()}_${idx}`,
      index: v.index || idx + 1,
      vendorName: v.vendorName,
      amount: v.amount || 0,
    }));
    const khataItems = (rozSlip?.khatayItems || []).map((k, idx) => ({
      id: `rk_scan_${Date.now()}_${idx}`,
      name: k.name,
      amount: k.amount || 0,
    }));

    return {
      lastClosingLedger: rozP1,
      greenPenSale: rozP2,
      vendorPayments: vendorItems,
      manualVendorPaymentsTotal:
        rozSlip?.vendorPaymentsTotal !== undefined && rozSlip.vendorPaymentsTotal !== vendorListSum
          ? rozSlip.vendorPaymentsTotal
          : vendorItems.length === 0
          ? rozP4
          : undefined,
      khatayItems: khataItems,
      manualKhatayTotal:
        rozSlip?.khatayTotal !== undefined && rozSlip.khatayTotal !== khataListSum
          ? rozSlip.khatayTotal
          : khataItems.length === 0
          ? rozP6
          : undefined,
      manualDenominationTotal:
        rozSlip?.denominationTotal !== undefined && rozSlip.denominationTotal !== computedCountedCash
          ? rozSlip.denominationTotal
          : undefined,
      slipPoint3Total: rozSlip?.point3Total,
      slipPoint4Total: rozSlip?.vendorPaymentsTotal,
      slipPoint5Balance: rozSlip?.point5Balance,
      slipPoint6KhatayTotal: rozSlip?.khatayTotal,
      slipPoint7DenominationTotal: rozSlip?.denominationTotal,
      baqayaAmount: rozSlip?.baqayaAmount,
    };
  };

  const buildPartyEntriesPayload = () => {
    if (extractedData?.partyEntries && extractedData.partyEntries.length > 0) {
      return extractedData.partyEntries.map((p) => ({
        id: `party_scanned_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        partyName: p.partyName,
        type: p.type || ('payment_out' as PartyTransactionType),
        amount: p.amount,
        billNumber: p.billNumber,
        notes: p.notes,
        timestamp: 'Scanned Slip',
      }));
    }
    return (rozSlip?.vendorPayments || []).map((v, idx) => ({
      id: `party_roz_${Date.now()}_${idx}`,
      partyName: v.vendorName,
      type: 'payment_out' as PartyTransactionType,
      amount: v.amount,
      notes: 'Roznamcha Left Page Payment',
      timestamp: 'Scanned Slip',
    }));
  };

  const handleApplyToActiveSession = () => {
    if (!extractedData) return;

    applyScannedData(
      {
        date: extractedData.date,
        previousCashBalance: rozP1,
        manualCashSaleOverride: rozP2 || extractedData.manualCashSaleOverride,
        bankDeposit: extractedData.bankDeposit,
        roznamcha: buildRoznamchaPayload(),
        notesCount: {
          5000: extractedData.notesCount?.[5000] || 0,
          1000: extractedData.notesCount?.[1000] || 0,
          500: extractedData.notesCount?.[500] || 0,
          100: extractedData.notesCount?.[100] || 0,
          50: extractedData.notesCount?.[50] || 0,
          20: extractedData.notesCount?.[20] || 0,
          10: extractedData.notesCount?.[10] || 0,
          1: extractedData.notesCount?.[1] || 0,
          coins: extractedData.notesCount?.coins || 0,
        },
        expenses: (extractedData.expenses || []).map((e) => ({
          id: `exp_scanned_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: e.title,
          category: e.category || 'miscellaneous',
          amount: e.amount,
          paidTo: e.paidTo,
          voucherNumber: e.voucherNumber,
          timestamp: 'Scanned Slip',
        })),
        partyEntries: buildPartyEntriesPayload(),
        onlinePayments: (extractedData.onlinePayments || []).map((o) => ({
          id: `op_scanned_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          customerName: o.customerName,
          method: o.method || 'other_bank',
          amount: o.amount,
          referenceNumber: o.referenceNumber || 'SLIP-REF',
          timestamp: 'Scanned Slip',
        })),
        closingNotes: extractedData.closingNotes,
      },
      selectedImage || undefined,
      extractedData.summaryHighlights
    );

    setAppliedSuccess('Applied & saved calculation results (Sale, Expenses, Credits, Notes & Diff) to Closing Records!');
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => {
      onClose();
      if (onNavigateToRoznamcha) onNavigateToRoznamcha();
    }, 1100);
  };

  const handleSaveToArchiveRecords = () => {
    if (!extractedData) return;

    saveScannedToHistory(
      {
        date: extractedData.date,
        previousCashBalance: rozP1,
        manualCashSaleOverride: rozP2 || extractedData.manualCashSaleOverride,
        bankDeposit: extractedData.bankDeposit,
        roznamcha: buildRoznamchaPayload(),
        notesCount: {
          5000: extractedData.notesCount?.[5000] || 0,
          1000: extractedData.notesCount?.[1000] || 0,
          500: extractedData.notesCount?.[500] || 0,
          100: extractedData.notesCount?.[100] || 0,
          50: extractedData.notesCount?.[50] || 0,
          20: extractedData.notesCount?.[20] || 0,
          10: extractedData.notesCount?.[10] || 0,
          1: extractedData.notesCount?.[1] || 0,
          coins: extractedData.notesCount?.coins || 0,
        },
        expenses: (extractedData.expenses || []).map((e) => ({
          id: `exp_scanned_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: e.title,
          category: e.category || 'miscellaneous',
          amount: e.amount,
          paidTo: e.paidTo,
          voucherNumber: e.voucherNumber,
          timestamp: 'Scanned Slip',
        })),
        partyEntries: buildPartyEntriesPayload(),
        onlinePayments: (extractedData.onlinePayments || []).map((o) => ({
          id: `op_scanned_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          customerName: o.customerName,
          method: o.method || 'other_bank',
          amount: o.amount,
          referenceNumber: o.referenceNumber || 'SLIP-REF',
          timestamp: 'Scanned Slip',
        })),
        closingNotes: extractedData.closingNotes,
      },
      selectedImage || undefined,
      extractedData.summaryHighlights
    );

    setAppliedSuccess('Saved directly with Difference Amount to Daily Closing Records!');
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
    setTimeout(() => {
      onClose();
      if (onNavigateToRecords) onNavigateToRecords();
    }, 1100);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl p-4 sm:p-5 space-y-4 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-start border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-sky-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Get Closing Data by Picture
                </h3>
                <span className="text-[10px] bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold px-1.5 py-0.2 rounded shadow-sm">
                  AI VISION
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Capture or upload daily closing slip, POS Z-report, or handwritten roznamcha
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Toast Banner */}
        {appliedSuccess && (
          <div className="bg-emerald-600/90 text-white text-xs px-3.5 py-2.5 rounded-xl flex items-center space-x-2 shadow-lg animate-fade-in shrink-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="font-semibold">{appliedSuccess}</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* STEP 1: Upload or capture slip */}
          {!selectedImage && (
            <div className="space-y-3">
              {/* Drop / Select Area */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-2xl p-6 text-center space-y-3 bg-slate-800/40 hover:bg-slate-800/70 transition cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-white">
                    Tap to upload or take a picture of daily closing slip
                  </p>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                    Supports camera photos, receipt chits, handwritten cashier diaries, POS printouts (JPEG, PNG, WEBP)
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      cameraInputRef.current?.click();
                    }}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm active:scale-95 transition"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Take Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 transition"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Browse Files</span>
                  </button>
                </div>
              </div>

              {/* Hidden File Inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />

              {/* Sample Closing Slips for Instant Testing */}
              <div className="bg-slate-800/60 border border-slate-700/70 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-300">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Quick Test with Realistic Sample Slips:</span>
                  </div>
                  <span className="text-[10px] text-slate-400">1-Tap Demo</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleLoadRoznamchaSample}
                    className="sm:col-span-2 bg-gradient-to-r from-emerald-950/70 to-slate-900 border border-emerald-500/40 hover:border-emerald-400 rounded-lg p-2.5 text-left transition group text-xs"
                  >
                    <div className="font-bold text-emerald-300 group-hover:text-emerald-200 text-xs flex items-center justify-between">
                      <span>📓 Your Guided Roznamcha Closing Book (Points 1–8)</span>
                      <span className="text-[9px] bg-emerald-500/20 px-1.5 py-0.5 rounded">Test Real Sheet</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Tests AI extraction on your handwritten two-page ledger &amp; Difference calculation
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadSample('chit', 'Cash & Carry Evening Chit')}
                    className="bg-slate-900/80 hover:bg-slate-900 border border-slate-700 hover:border-teal-500/50 rounded-lg p-2 text-left transition group text-xs"
                  >
                    <div className="font-bold text-teal-400 group-hover:text-teal-300 text-[11px]">
                      Store Evening Chit
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                      Denominations 5k-Rs.1 + Expenses
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLoadSample('handwritten', 'Handwritten Roznamcha')}
                    className="bg-slate-900/80 hover:bg-slate-900 border border-slate-700 hover:border-sky-500/50 rounded-lg p-2 text-left transition group text-xs"
                  >
                    <div className="font-bold text-sky-400 group-hover:text-sky-300 text-[11px]">
                      Handwritten Roznamcha Slip
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                      Urdu/English diary + float check
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Image Preview & Scan Action */}
          {selectedImage && !extractedData && (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 flex flex-col items-center">
                <img
                  src={selectedImage}
                  alt="Daily Closing Slip"
                  className={`max-h-64 object-contain w-full transition ${showFullImage ? 'max-h-none' : ''}`}
                />

                <div className="absolute top-2 right-2 flex items-center space-x-1">
                  <button
                    onClick={() => setShowFullImage(!showFullImage)}
                    className="p-1.5 rounded-lg bg-slate-900/80 backdrop-blur text-slate-300 hover:text-white transition text-xs flex items-center gap-1"
                    title={showFullImage ? 'Shrink' : 'Expand full view'}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{showFullImage ? 'Fit' : 'Expand'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedImage(null);
                      setScanError(null);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900/80 backdrop-blur text-slate-300 hover:text-rose-400 transition"
                    title="Remove and pick another"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-full bg-slate-900/90 border-t border-slate-800 px-3 py-1.5 text-[11px] text-slate-400 flex items-center justify-between">
                  <span className="truncate max-w-[200px]">{fileName || 'Closing Document Slip'}</span>
                  <span className="text-emerald-400 font-medium">Ready to extract</span>
                </div>
              </div>

              {/* Progress animation when scanning */}
              {isScanning ? (
                <div className="bg-slate-800/90 border border-emerald-500/40 rounded-xl p-4 text-center space-y-2.5 animate-pulse">
                  <div className="flex items-center justify-center space-x-2 text-emerald-400">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="text-xs font-bold tracking-wide">
                      ANALYZING REGISTER SLIP WITH GEMINI AI...
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-medium">{scanStepText}</p>
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-400 h-full w-4/5 animate-pulse rounded-full"></div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={runAiExtraction}
                  className="w-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-emerald-900/40 active:scale-[0.99] transition border border-emerald-400/30"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Extract Closing Figures with Gemini AI</span>
                </button>
              )}

              {scanError && (
                <div className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-3 text-xs text-rose-300 flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <div>
                    <span className="font-bold">Extraction Notice: </span>
                    <span>{scanError}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Verification & Review Drawer */}
          {extractedData && (
            <div className="space-y-3.5 animate-fade-in">
              {/* Slip Snapshot pill */}
              <div className="bg-slate-800/70 border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <img
                    src={selectedImage!}
                    alt="Thumbnail"
                    className="w-10 h-10 object-cover rounded-lg border border-slate-700 cursor-pointer hover:opacity-80"
                    onClick={() => setShowFullImage(!showFullImage)}
                    title="Click to view slip photo"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-white">
                        {extractedData.storeName || settings.storeName || 'Store Register'}
                      </span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-1.5 py-0.2 rounded border border-emerald-500/30">
                        {extractedData.date || 'Today'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Cashier: <strong className="text-slate-300">{extractedData.cashierName || settings.cashierName}</strong>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setExtractedData(null);
                  }}
                  className="text-xs text-slate-400 hover:text-white underline underline-offset-2 flex items-center gap-1"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Scan Another</span>
                </button>
              </div>

              {/* Roznamcha Points 1-8 & Difference Amount Review Box */}
              <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950/30 border border-emerald-500/40 rounded-xl p-3 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-700/70 pb-2">
                  <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <span>📓</span> Roznamcha Points 1–8 &amp; Difference Audit
                  </span>
                  <span
                    className={`text-xs font-black px-2 py-0.5 rounded-lg mono-num ${
                      rozDiff === 0
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : rozDiff > 0
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    Diff: {formatPKR(rozDiff)}
                  </span>
                </div>

                {/* Editable Points Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-900/80 border border-slate-700/80 rounded-lg p-2">
                    <label className="text-[10px] text-slate-400 block mb-1">
                      1. Last Closing Ledger
                    </label>
                    <input
                      type="number"
                      value={rozP1}
                      onChange={(e) => updateExtractedRoznamchaField('lastClosingLedger', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-700 focus:border-sky-400 rounded px-2 py-1 text-right font-bold text-white mono-num text-xs outline-none"
                    />
                  </div>

                  <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-lg p-2">
                    <label className="text-[10px] text-emerald-300 block mb-1">
                      2. Green Pen Sale Amount
                    </label>
                    <input
                      type="number"
                      value={rozP2}
                      onChange={(e) => updateExtractedRoznamchaField('greenPenSale', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-emerald-500/40 focus:border-emerald-400 rounded px-2 py-1 text-right font-bold text-emerald-300 mono-num text-xs outline-none"
                    />
                  </div>

                  <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-2">
                    <span className="text-[10px] text-slate-400 block">3. Total (1 + 2)</span>
                    <span className="font-bold text-sky-300 mono-num text-xs">{formatPKR(rozP3)}</span>
                  </div>

                  <div className="bg-slate-900/80 border border-rose-500/30 rounded-lg p-2">
                    <label className="text-[10px] text-rose-300 block mb-1">
                      4 &amp; 8. Vendor Payments
                    </label>
                    <input
                      type="number"
                      value={rozP4}
                      onChange={(e) => updateExtractedRoznamchaField('vendorPaymentsTotal', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-rose-500/40 focus:border-rose-400 rounded px-2 py-1 text-right font-bold text-rose-300 mono-num text-xs outline-none"
                    />
                  </div>

                  <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-2">
                    <span className="text-[10px] text-slate-400 block">5. Balance (3 − 4)</span>
                    <span className="font-bold text-indigo-300 mono-num text-xs">{formatPKR(rozP5)}</span>
                  </div>

                  <div className="bg-slate-900/80 border border-indigo-500/30 rounded-lg p-2">
                    <label className="text-[10px] text-indigo-300 block mb-1">
                      6. Khatay / Credit Total
                    </label>
                    <input
                      type="number"
                      value={rozP6}
                      onChange={(e) => updateExtractedRoznamchaField('khatayTotal', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-indigo-500/40 focus:border-indigo-400 rounded px-2 py-1 text-right font-bold text-indigo-300 mono-num text-xs outline-none"
                    />
                  </div>

                  <div className="col-span-2 bg-slate-900/80 border border-emerald-500/30 rounded-lg p-2 flex items-center justify-between gap-2">
                    <label className="text-[10px] text-emerald-300 font-semibold">
                      7. Denomination Total Left:
                    </label>
                    <input
                      type="number"
                      value={rozP7}
                      onChange={(e) => updateExtractedRoznamchaField('denominationTotal', parseFloat(e.target.value) || 0)}
                      className="w-36 bg-slate-950 border border-emerald-500/40 focus:border-emerald-400 rounded px-2 py-1 text-right font-bold text-emerald-300 mono-num text-xs outline-none"
                    />
                  </div>
                </div>

                {/* Difference Summary Bar */}
                <div className={`rounded-lg p-2.5 text-xs flex items-center justify-between border ${
                  rozDiff === 0
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                    : rozDiff > 0
                    ? 'bg-rose-950/50 border-rose-500/40 text-rose-300'
                    : 'bg-amber-950/50 border-amber-500/40 text-amber-300'
                }`}>
                  <div>
                    <span className="font-bold block">Difference Amount (5 − 6 − 7):</span>
                    <span className="text-[10px] opacity-85">
                      {formatPKR(rozP5)} − {formatPKR(rozP6)} − {formatPKR(rozP7)}
                    </span>
                  </div>
                  <span className="text-sm font-black mono-num">{formatPKR(rozDiff)}</span>
                </div>
              </div>

              {/* Highlights Summary */}
              {extractedData.summaryHighlights && extractedData.summaryHighlights.length > 0 && (
                <div className="bg-slate-800/50 border border-slate-700/60 rounded-xl p-3 space-y-1 text-xs">
                  <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>AI Slip Summary Highlights:</span>
                  </div>
                  <ul className="list-disc list-inside text-slate-300 text-[11px] space-y-0.5">
                    {extractedData.summaryHighlights.map((hl, i) => (
                      <li key={i}>{hl}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Total Physical Cash Counted Card */}
              <div className="bg-slate-800/90 border border-slate-700 rounded-xl p-3 space-y-2">
                <div className="flex justify-between items-center border-b border-slate-700/60 pb-2">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <span>💵</span> Extracted Physical Cash Breakdown
                  </span>
                  <span className="text-sm font-extrabold text-emerald-400 mono-num">
                    {formatPKR(computedCountedCash)}
                  </span>
                </div>

                {/* Denominations Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-xs">
                  {[5000, 1000, 500, 100, 50, 20, 10, 1].map((val) => {
                    const count = extractedData.notesCount?.[val as keyof typeof extractedData.notesCount] || 0;
                    const subtotal = count * val;
                    return (
                      <div
                        key={val}
                        className={`p-1.5 rounded-lg border text-center transition ${
                          count > 0
                            ? 'bg-slate-900 border-slate-700'
                            : 'bg-slate-900/40 border-slate-800/60 opacity-60'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">Rs. {val}</div>
                        <div className="font-bold text-white mono-num">x {count}</div>
                        <div className="text-[9px] text-emerald-400/90 mono-num mt-0.5">
                          {formatPKR(subtotal)}
                        </div>
                      </div>
                    );
                  })}

                  {/* Loose Coins */}
                  <div className="p-1.5 rounded-lg border bg-slate-900 border-slate-700 text-center">
                    <div className="text-[10px] text-slate-400">Loose Coins</div>
                    <div className="font-bold text-white mono-num">
                      {formatPKR(extractedData.notesCount?.coins || 0)}
                    </div>
                    <div className="text-[9px] text-teal-400/90 mono-num mt-0.5">Bhan / Rezkari</div>
                  </div>
                </div>
              </div>

              {/* Financial Inflows & Outflows */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                {/* Float / Opening Cash */}
                <div className="bg-slate-800/70 border border-slate-700/70 rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-400 block">Opening Float</span>
                  <span className="font-bold text-slate-200 mono-num text-sm">
                    {formatPKR(extractedData.previousCashBalance || 0)}
                  </span>
                </div>

                {/* Bank Deposit */}
                <div className="bg-slate-800/70 border border-slate-700/70 rounded-xl p-2.5">
                  <span className="text-[10px] text-slate-400 block">Bank Deposit</span>
                  <span className="font-bold text-sky-400 mono-num text-sm">
                    {formatPKR(extractedData.bankDeposit || 0)}
                  </span>
                </div>
              </div>

              {/* Extracted Expenses List */}
              {extractedData.expenses && extractedData.expenses.length > 0 && (
                <div className="bg-slate-800/70 border border-slate-700/70 rounded-xl p-3 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <span>💸</span> Extracted Expenses ({extractedData.expenses.length})
                    </span>
                    <span className="text-xs font-bold text-rose-400 mono-num">
                      Total: {formatPKR(computedExpensesTotal)}
                    </span>
                  </div>

                  <div className="space-y-1 pt-1 max-h-32 overflow-y-auto pr-1">
                    {extractedData.expenses.map((exp, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-900/80 border border-slate-800 rounded-lg p-1.5 flex justify-between items-center text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-medium text-slate-200 block truncate text-[11px]">
                            {exp.title}
                          </span>
                          {exp.paidTo && (
                            <span className="text-[9px] text-slate-400">Paid to: {exp.paidTo}</span>
                          )}
                        </div>
                        <span className="font-bold text-rose-400 mono-num shrink-0 text-xs">
                          {formatPKR(exp.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Extracted Party Transactions */}
              {extractedData.partyEntries && extractedData.partyEntries.length > 0 && (
                <div className="bg-slate-800/70 border border-slate-700/70 rounded-xl p-3 space-y-1.5">
                  <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                    <span>👤</span> Extracted Party Transactions ({extractedData.partyEntries.length})
                  </div>

                  <div className="space-y-1 pt-1 max-h-32 overflow-y-auto pr-1">
                    {extractedData.partyEntries.map((party, idx) => (
                      <div
                        key={idx}
                        className="bg-slate-900/80 border border-slate-800 rounded-lg p-1.5 flex justify-between items-center text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-medium text-slate-200 block truncate text-[11px]">
                            {party.partyName}
                          </span>
                          <span className={`text-[9px] font-semibold px-1 rounded ${
                            party.type === 'recovery_in' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                          }`}>
                            {party.type === 'recovery_in' ? '+ Recovery In' : '- Payment Out'}
                          </span>
                        </div>
                        <span className="font-bold mono-num shrink-0 text-xs text-white">
                          {formatPKR(party.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons: Apply to Active Session OR Save Directly to Historical Archive */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleApplyToActiveSession}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-emerald-900/30 active:scale-[0.98] transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Apply Figures to Current Working Register</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveToArchiveRecords}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-indigo-900/30 active:scale-[0.98] transition border border-indigo-400/30"
                >
                  <Archive className="w-4 h-4" />
                  <span>Save Directly into Daily Closing Records Archive</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-800 pt-2 shrink-0 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Gemini 4 Hydrogen AI Vision Enabled</span>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-xs px-2 py-1 rounded"
          >
            Cancel / Close
          </button>
        </div>
      </div>
    </div>
  );
};
