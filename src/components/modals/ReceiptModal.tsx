import React from 'react';
import { Printer, X, Download } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay, getCategoryLabel, getPaymentMethodLabel } from '../../utils/formatters';
import { downloadPDF } from '../../utils/pdfGenerator';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose }) => {
  const { register, settings, calculations } = useRegister();

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const nc = register.notesCount;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in print:p-0 print:bg-white print:static">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-4 space-y-3.5 shadow-2xl max-h-[90vh] flex flex-col print:border-none print:shadow-none print:max-w-none print:p-0 print:bg-white print:text-black">
        {/* Modal Toolbar (hidden during print) */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 shrink-0 print:hidden">
          <div className="flex items-center space-x-2">
            <Printer className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Store Cash Register Slip
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => downloadPDF(register, calculations, settings)}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded flex items-center space-x-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </button>
            <button
              onClick={handlePrint}
              className="text-xs bg-amber-600 hover:bg-amber-500 text-white font-semibold px-2.5 py-1 rounded flex items-center space-x-1"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Slip</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* PRINTABLE THERMAL SLIP BODY */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs text-slate-300 font-mono print:text-black print:overflow-visible">
          {/* Slip Header */}
          <div className="text-center border-b border-dashed border-slate-700 print:border-black pb-2.5">
            <h2 className="text-sm font-black text-white print:text-black tracking-wider uppercase">
              {settings.storeName}
            </h2>
            {settings.branchName && (
              <p className="text-[11px] text-slate-400 print:text-black">{settings.branchName}</p>
            )}
            <p className="text-[10px] text-slate-500 print:text-black">
              Date: {formatDateDisplay(register.date)} | Cashier: {settings.cashierName}
            </p>
            <div className="text-[9px] uppercase tracking-widest text-emerald-400 print:text-black mt-1 font-bold">
              *** DAILY CASHIER REGISTER AUDIT ***
            </div>
          </div>

          {/* Highlights */}
          <div className="space-y-1 py-1 border-b border-dashed border-slate-700 print:border-black">
            <div className="flex justify-between">
              <span>Gross Cash Sales:</span>
              <span className="font-bold text-white print:text-black">{formatPKR(calculations.cashSaleAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Store Expenses (Paid):</span>
              <span className="font-bold text-rose-400 print:text-black">-{formatPKR(calculations.expensesTotal)}</span>
            </div>
            {calculations.partyRecoveryTotal > 0 && (
              <div className="flex justify-between">
                <span>Party Recoveries (In):</span>
                <span>+{formatPKR(calculations.partyRecoveryTotal)}</span>
              </div>
            )}
            {calculations.partyPaymentTotal > 0 && (
              <div className="flex justify-between">
                <span>Supplier Payments (Out):</span>
                <span>-{formatPKR(calculations.partyPaymentTotal)}</span>
              </div>
            )}
            {calculations.bankDeposit > 0 && (
              <div className="flex justify-between">
                <span>Bank Deposit / Drop:</span>
                <span>-{formatPKR(calculations.bankDeposit)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 border-t border-slate-800 print:border-black font-bold">
              <span>Expected Ledger Cash:</span>
              <span>{formatPKR(calculations.theoreticalCash)}</span>
            </div>
            <div className="flex justify-between font-bold text-emerald-400 print:text-black">
              <span>Physical Counted Cash:</span>
              <span>{formatPKR(calculations.physicalCash)}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Variance:</span>
              <span>{calculations.variance === 0 ? 'Rs. 0 (BALANCED)' : formatPKR(calculations.variance)}</span>
            </div>
          </div>

          {/* Currency Breakdown */}
          <div className="space-y-1 py-1 border-b border-dashed border-slate-700 print:border-black">
            <div className="text-[10px] font-bold uppercase text-slate-400 print:text-black mb-1">
              Currency Notes Breakdown
            </div>
            {[
              { label: '5000 x', qty: nc[5000], sum: nc[5000] * 5000 },
              { label: '1000 x', qty: nc[1000], sum: nc[1000] * 1000 },
              { label: ' 500 x', qty: nc[500], sum: nc[500] * 500 },
              { label: ' 100 x', qty: nc[100], sum: nc[100] * 100 },
              { label: '  50 x', qty: nc[50], sum: nc[50] * 50 },
              { label: '  20 x', qty: nc[20], sum: nc[20] * 20 },
              { label: '  10 x', qty: nc[10], sum: nc[10] * 10 },
              { label: '   1 x', qty: nc[1], sum: nc[1] * 1 },
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-[11px]">
                <span>Rs. {row.label} {row.qty || 0}</span>
                <span>{formatPKR(row.sum || 0)}</span>
              </div>
            ))}
            {nc.coins > 0 && (
              <div className="flex justify-between text-[11px]">
                <span>Coins & Others:</span>
                <span>{formatPKR(nc.coins)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold pt-1 border-t border-slate-800 print:border-black">
              <span>Total Pieces: {calculations.allNotesPieces}</span>
              <span>{formatPKR(calculations.physicalCash)}</span>
            </div>
          </div>

          {/* Expenses list summary */}
          {register.expenses.length > 0 && (
            <div className="space-y-1 py-1 border-b border-dashed border-slate-700 print:border-black">
              <div className="text-[10px] font-bold uppercase text-slate-400 print:text-black mb-1">
                Store Expenses ({register.expenses.length})
              </div>
              {register.expenses.map((e) => (
                <div key={e.id} className="flex justify-between text-[10px]">
                  <span className="truncate max-w-[200px]">{e.title}</span>
                  <span>{formatPKR(e.amount)}</span>
                </div>
              ))}
            </div>
          )}

          {/* Digital Sales */}
          {register.onlinePayments.length > 0 && (
            <div className="space-y-1 py-1 border-b border-dashed border-slate-700 print:border-black">
              <div className="text-[10px] font-bold uppercase text-slate-400 print:text-black mb-1">
                Digital & Online Sales ({formatPKR(calculations.onlinePaymentsTotal)})
              </div>
              {register.onlinePayments.map((o) => (
                <div key={o.id} className="flex justify-between text-[10px]">
                  <span className="truncate max-w-[200px]">{getPaymentMethodLabel(o.method)}</span>
                  <span>{formatPKR(o.amount)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold pt-1 border-t border-slate-800 print:border-black">
                <span>Total Store Turnover:</span>
                <span>{formatPKR(calculations.totalTurnover)}</span>
              </div>
            </div>
          )}

          {/* Signature Lines */}
          <div className="pt-6 pb-2 grid grid-cols-2 gap-4 text-center text-[10px] text-slate-400 print:text-black">
            <div>
              <div className="border-t border-slate-600 print:border-black pt-1">
                Cashier Signature
              </div>
            </div>
            <div>
              <div className="border-t border-slate-600 print:border-black pt-1">
                Manager / Owner Signature
              </div>
            </div>
          </div>

          <div className="text-center text-[9px] text-slate-500 print:text-black">
            Generated via General Cashier Daily Store Register App
          </div>
        </div>

        {/* Modal footer (hidden in print) */}
        <div className="pt-2 border-t border-slate-800 flex justify-end print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
