import React from 'react';
import {
  Smartphone,
  Download,
  Share2,
  CheckCircle2,
  X,
  ExternalLink,
  Sparkles,
  WifiOff,
  Zap,
} from 'lucide-react';
import { usePWAInstall } from '../../utils/usePWAInstall';

interface InstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!isOpen) return null;

  const handleInstallClick = async () => {
    const success = await install();
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-md w-full p-4 sm:p-5 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 text-slate-400 hover:text-white p-1 rounded-lg transition"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 via-indigo-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-sky-900/40 shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Install as Android / iOS App
              </h2>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.2 rounded border border-emerald-500/30">
                STANDALONE PWA
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Run without browser tabs or URL bars, full screen like a native mobile app
            </p>
          </div>
        </div>

        {/* Status banner */}
        {isInstalled ? (
          <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 flex items-center space-x-2 text-emerald-300 text-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold">
              App is currently installed and running in standalone mobile mode!
            </span>
          </div>
        ) : isInstallable ? (
          <div className="bg-indigo-950/60 border border-indigo-500/40 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-indigo-300 font-semibold">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Ready for 1-Tap Installation!</span>
              </span>
              <span className="text-[10px] bg-indigo-500/30 px-1.5 py-0.5 rounded text-indigo-200">
                Chrome Android / Desktop
              </span>
            </div>
            <button
              type="button"
              onClick={handleInstallClick}
              className="w-full bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 active:scale-95 text-white font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-sky-900/50 transition border border-sky-400/30"
            >
              <Download className="w-4 h-4" />
              <span>📲 Install Cashier Register Now</span>
            </button>
          </div>
        ) : null}

        {/* Benefits Cards */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700/60">
            <div className="text-emerald-400 flex justify-center mb-1">
              <Zap className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-200 text-[11px]">Instant Launch</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Launches straight from home screen icon</div>
          </div>

          <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700/60">
            <div className="text-sky-400 flex justify-center mb-1">
              <WifiOff className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-200 text-[11px]">100% Offline</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Works smoothly without internet</div>
          </div>

          <div className="bg-slate-800/70 p-2 rounded-xl border border-slate-700/60">
            <div className="text-amber-400 flex justify-center mb-1">
              <Smartphone className="w-4 h-4" />
            </div>
            <div className="font-bold text-slate-200 text-[11px]">Zero Browser Bars</div>
            <div className="text-[9px] text-slate-400 mt-0.5">Full screen standalone layout</div>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="space-y-3 pt-1">
          {/* Android Chrome Instructions */}
          <div className="bg-slate-800/60 border border-slate-700/70 rounded-xl p-3 space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
              <span>🤖 On Android (Google Chrome / Brave / Edge)</span>
            </div>
            <ol className="list-decimal list-inside text-slate-300 space-y-1.5 text-[11px] leading-relaxed">
              <li>
                In your Chrome browser, tap the menu button (<strong>3 vertical dots ⋮</strong> at top-right corner).
              </li>
              <li>
                Select <strong>&ldquo;Install app&rdquo;</strong> (or <strong>&ldquo;Add to Home screen&rdquo;</strong>).
              </li>
              <li>
                Tap <strong>&ldquo;Install&rdquo;</strong> on the popup prompt.
              </li>
              <li>
                The green <strong>Cashier Register</strong> icon will appear on your phone home screen!
              </li>
            </ol>
          </div>

          {/* iOS Safari Instructions */}
          <div className="bg-slate-800/60 border border-slate-700/70 rounded-xl p-3 space-y-2 text-xs">
            <div className="flex items-center space-x-2 text-sky-400 font-bold">
              <span>🍏 On iPhone / iPad (Apple Safari)</span>
            </div>
            <ol className="list-decimal list-inside text-slate-300 space-y-1.5 text-[11px] leading-relaxed">
              <li>
                Open this app in <strong>Safari</strong> browser.
              </li>
              <li>
                Tap the <strong>Share button</strong> (<Share2 className="w-3.5 h-3.5 inline mx-0.5 text-sky-400" /> rectangle with upward arrow) at the bottom bar.
              </li>
              <li>
                Scroll down and tap <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
              </li>
              <li>
                Tap <strong>&ldquo;Add&rdquo;</strong> in the top right. Done!
              </li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl transition"
          >
            Got it, Close
          </button>
        </div>
      </div>
    </div>
  );
};
