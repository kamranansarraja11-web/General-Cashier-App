import React, { useState, useRef } from 'react';
import {
  X,
  Store,
  User,
  MapPin,
  Phone,
  Building,
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertCircle,
  FileCode,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useRegister } from '../../context/RegisterContext';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    settings,
    updateSettings,
    history,
    register,
    exportBackupJSON,
    importBackupJSON,
  } = useRegister();

  const [storeName, setStoreName] = useState(settings.storeName);
  const [branchName, setBranchName] = useState(settings.branchName);
  const [cashierName, setCashierName] = useState(settings.cashierName);
  const [phone, setPhone] = useState(settings.phone);
  const [city, setCity] = useState(settings.city);

  // Backup & Restore states
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('merge');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      storeName: storeName.trim() || 'General Cashier Register',
      branchName: branchName.trim(),
      cashierName: cashierName.trim() || 'Cashier',
      phone: phone.trim(),
      city: city.trim(),
    });
    onClose();
  };

  const handleExport = () => {
    try {
      exportBackupJSON();
      setStatusMessage({
        type: 'success',
        text: `Export complete! Downloaded backup with 1 active register and ${history.length} archived records.`,
      });
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Export failed: ${err?.message || 'Unknown error'}`,
      });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setStatusMessage(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const res = importBackupJSON(content, importMode);
        if (res.success) {
          setStatusMessage({
            type: 'success',
            text: res.message,
          });
          confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
          // If settings changed, update form fields
          try {
            const parsed = JSON.parse(content);
            if (parsed.settings) {
              setStoreName(parsed.settings.storeName || storeName);
              setBranchName(parsed.settings.branchName || branchName);
              setCashierName(parsed.settings.cashierName || cashierName);
              setPhone(parsed.settings.phone || phone);
              setCity(parsed.settings.city || city);
            }
          } catch {
            // Ignore minor parsing for local state
          }
        } else {
          setStatusMessage({
            type: 'error',
            text: res.message,
          });
        }
      } catch (err: any) {
        setStatusMessage({
          type: 'error',
          text: `Failed to read file: ${err?.message || 'Invalid format'}`,
        });
      } finally {
        setIsProcessing(false);
        // Reset file input so same file can be selected again if needed
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      setIsProcessing(false);
      setStatusMessage({
        type: 'error',
        text: 'Error reading selected file from disk.',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-4 sm:p-5 space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-3 sticky top-0 bg-slate-900 z-10">
          <div className="flex items-center space-x-2">
            <Store className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-white">Store Settings & Data Backup</h3>
              <p className="text-[11px] text-slate-400">Configure store details and manage manual JSON backups</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status notification banner */}
        {statusMessage && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 animate-fade-in ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 font-medium leading-relaxed">{statusMessage.text}</div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-slate-400 hover:text-white shrink-0 ml-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Store Profile & Information</span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
              <Store className="w-3.5 h-3.5 text-slate-400" />
              <span>Store / Supermarket Name *</span>
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="e.g. Al-Madina Cash & Carry"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>Branch Name</span>
              </label>
              <input
                type="text"
                value={branchName}
                onChange={(e) => setBranchName(e.target.value)}
                placeholder="e.g. Main Market Branch"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>City / Location</span>
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Lahore, Pakistan"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>Cashier Name</span>
              </label>
              <input
                type="text"
                value={cashierName}
                onChange={(e) => setCashierName(e.target.value)}
                placeholder="e.g. Muhammad Kamran"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Owner/WhatsApp #</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 03001234567"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-1">
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-sm transition active:scale-95"
            >
              Save Store Profile
            </button>
          </div>
        </form>

        {/* Manual Backup & Restore Section */}
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-sky-400" />
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Manual Backup & Restore (JSON)
              </h4>
            </div>
            <span className="text-[10px] text-slate-400 font-mono bg-slate-800/80 px-2 py-0.5 rounded border border-slate-700">
              {history.length} Saved Days + Current
            </span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed">
            Download your full register database (denominations, expenses, party entries, and settings) as a portable <strong className="text-slate-300">.json</strong> file to safely transfer or archive your records.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Export JSON Button */}
            <div className="bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-xl p-3 flex flex-col justify-between space-y-2 transition">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Export Backup</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  Save all current store data to a JSON backup file.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExport}
                className="w-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-100 font-semibold text-xs py-2 px-3 rounded-lg border border-slate-700 flex items-center justify-center gap-1.5 transition shadow"
              >
                <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                <span>Export JSON File</span>
              </button>
            </div>

            {/* Import JSON Button */}
            <div className="bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-xl p-3 flex flex-col justify-between space-y-2 transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Upload className="w-3.5 h-3.5 text-sky-400" />
                    <span>Import Backup</span>
                  </div>
                  {/* Mode switch */}
                  <div className="flex items-center gap-1 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setImportMode('merge')}
                      className={`px-1.5 py-0.5 rounded ${
                        importMode === 'merge'
                          ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 font-bold'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title="Merge records without deleting existing history"
                    >
                      Merge
                    </button>
                    <button
                      type="button"
                      onClick={() => setImportMode('replace')}
                      className={`px-1.5 py-0.5 rounded ${
                        importMode === 'replace'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                      title="Replace all records with backup file"
                    >
                      Replace
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {importMode === 'merge'
                    ? 'Merges imported days with existing ones.'
                    : 'Overwrites current records with backup file.'}
                </p>
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelect}
                className="hidden"
              />

              <button
                type="button"
                disabled={isProcessing}
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-sky-900/40 hover:bg-sky-900/60 active:scale-95 text-sky-200 font-semibold text-xs py-2 px-3 rounded-lg border border-sky-700/50 flex items-center justify-center gap-1.5 transition shadow disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>{isProcessing ? 'Importing...' : 'Select JSON to Restore'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

