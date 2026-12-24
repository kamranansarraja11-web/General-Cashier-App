import React, { useState } from 'react';
import { Share2, Copy, FileText, Download, X, CheckCircle2 } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { generateWhatsAppReportText, shareToWhatsAppDirect } from '../../utils/whatsappGenerator';
import { downloadPDF, sharePDFToWhatsApp } from '../../utils/pdfGenerator';
import { exportRegisterToCSV } from '../../utils/csvExporter';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const { register, settings, calculations } = useRegister();
  const [copied, setCopied] = useState(false);
  const [targetPhone, setTargetPhone] = useState(settings.phone || '');

  if (!isOpen) return null;

  const reportText = generateWhatsAppReportText(register, calculations, settings);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = reportText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppSend = () => {
    shareToWhatsAppDirect(reportText, targetPhone);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-4 space-y-3.5 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-2.5 shrink-0">
          <div className="flex items-center space-x-2">
            <Share2 className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Share Store Register
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* WhatsApp direct phone number input */}
        <div className="space-y-1.5 shrink-0">
          <label className="text-[11px] font-medium text-slate-300 block">
            Target WhatsApp Number (Optional):
          </label>
          <div className="flex space-x-2">
            <input
              type="tel"
              placeholder="e.g. 03001234567"
              value={targetPhone}
              onChange={(e) => setTargetPhone(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
            />
            <button
              onClick={handleWhatsAppSend}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 active:scale-95 transition shadow-sm shrink-0"
            >
              <span>Send WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Action button pills */}
        <div className="grid grid-cols-3 gap-2 shrink-0">
          <button
            onClick={handleCopy}
            className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-semibold py-2 px-2 rounded-lg flex items-center justify-center space-x-1.5 active:scale-95 transition"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Text'}</span>
          </button>

          <button
            onClick={() => sharePDFToWhatsApp(register, calculations, settings)}
            className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-semibold py-2 px-2 rounded-lg flex items-center justify-center space-x-1.5 active:scale-95 transition"
          >
            <FileText className="w-3.5 h-3.5 text-rose-400" />
            <span>Share PDF</span>
          </button>

          <button
            onClick={() => exportRegisterToCSV(register, calculations, settings)}
            className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-semibold py-2 px-2 rounded-lg flex items-center justify-center space-x-1.5 active:scale-95 transition"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Text Preview Box */}
        <div className="flex-1 min-h-[160px] overflow-hidden flex flex-col space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            WhatsApp Report Message Preview:
          </span>
          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5 overflow-y-auto text-[11px] text-slate-300 font-mono whitespace-pre-wrap leading-relaxed select-text">
            {reportText}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex justify-between items-center shrink-0">
          <button
            onClick={() => downloadPDF(register, calculations, settings)}
            className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF file</span>
          </button>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
