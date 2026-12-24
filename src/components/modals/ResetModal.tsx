import React from 'react';
import { AlertTriangle, RotateCcw, X } from 'lucide-react';
import { useRegister } from '../../context/RegisterContext';

interface ResetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResetModal: React.FC<ResetModalProps> = ({ isOpen, onClose }) => {
  const { resetRegister, loadDemoData } = useRegister();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm p-4 space-y-3.5 shadow-2xl">
        <div className="flex justify-between items-start">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>
          <h3 className="text-sm font-bold text-white">Reset Register Data?</h3>
          <p className="text-xs text-slate-400 mt-1">
            This will clear all note counts, party transactions, expenses, and digital payments for today.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            onClick={() => {
              resetRegister();
              onClose();
            }}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 transition active:scale-95 shadow-md"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Yes, Clear Everything to 0</span>
          </button>

          <button
            onClick={() => {
              loadDemoData();
              onClose();
            }}
            className="w-full bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-xs py-2 px-3 rounded-xl flex items-center justify-center space-x-2 transition border border-slate-700"
          >
            <span>Reload Sample / Demo Day Data</span>
          </button>

          <button
            onClick={onClose}
            className="w-full text-slate-400 hover:text-slate-200 text-xs py-1.5 transition text-center"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
