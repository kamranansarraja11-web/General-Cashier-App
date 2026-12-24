import React from 'react';
import { History, X, Trash2, ArrowUpRight, Calendar, Camera, Eye } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';
import { formatPKR, formatDateDisplay } from '../../utils/formatters';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRecordsTab?: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  onOpenRecordsTab,
}) => {
  const { history, loadHistoryDay, deleteHistoryDay, setCurrentTab } = useRegister();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg p-4 space-y-3.5 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 shrink-0">
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-white">Daily Registers Archive</h3>
              <p className="text-[11px] text-slate-400">Past closed store daily register records ({history.length} saved)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {history.length === 0 ? (
            <div className="bg-slate-800/40 border border-dashed border-slate-700 rounded-xl p-8 text-center text-slate-400 text-xs">
              No saved registers in archive yet. You can click &ldquo;Close &amp; Save Day&rdquo; on the Dashboard or scan a picture to archive daily registers.
            </div>
          ) : (
            history.map((item) => {
              const nc = item.notesCount;
              const totalCash =
                (nc[5000] || 0) * 5000 +
                (nc[1000] || 0) * 1000 +
                (nc[500] || 0) * 500 +
                (nc[100] || 0) * 100 +
                (nc[50] || 0) * 50 +
                (nc[20] || 0) * 20 +
                (nc[10] || 0) * 10 +
                (nc[1] || 0) * 1 +
                (nc.coins || 0);

              const expTotal = item.expenses.reduce((s, e) => s + (e.amount || 0), 0);

              return (
                <div
                  key={item.id}
                  className="bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 rounded-xl p-3 flex justify-between items-center transition shadow-sm gap-2"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {item.scannedImageUrl && (
                      <img
                        src={item.scannedImageUrl}
                        alt="Slip"
                        className="w-10 h-10 object-cover rounded-lg border border-slate-700 shrink-0"
                      />
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="text-xs font-bold text-white">
                          {formatDateDisplay(item.date)}
                        </span>
                        {item.isAiScanned && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-semibold px-1.5 py-0.2 rounded border border-emerald-500/30 flex items-center gap-1">
                            <Camera className="w-2.5 h-2.5" />
                            <span>AI Scanned</span>
                          </span>
                        )}
                        <span className="text-[10px] bg-slate-900 text-slate-400 font-mono px-1.5 py-0.2 rounded">
                          Closed
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center space-x-2 flex-wrap">
                        <span>Cash: <strong className="text-white mono-num">{formatPKR(totalCash)}</strong></span>
                        <span>•</span>
                        <span>Exp: <strong className="text-rose-400 mono-num">{formatPKR(expTotal)}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    <button
                      onClick={() => {
                        loadHistoryDay(item.id);
                        onClose();
                      }}
                      className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg flex items-center space-x-1 active:scale-95 transition"
                    >
                      <span>Load</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteHistoryDay(item.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-700 transition"
                      title="Delete Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-slate-800 pt-2 shrink-0 flex items-center justify-between gap-2">
          <button
            onClick={() => {
              setCurrentTab('tab-records');
              onClose();
            }}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline underline-offset-2"
          >
            Open Full Records Maintenance Tab →
          </button>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs py-1.5 px-3 rounded-lg font-semibold transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
