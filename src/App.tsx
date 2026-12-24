/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RegisterProvider, useRegister } from './context/RegisterContext';
import { Header } from './components/Header';
import { NavTabs } from './components/NavTabs';
import { DashboardTab } from './components/tabs/DashboardTab';
import { MajorNotesTab } from './components/tabs/MajorNotesTab';
import { AllNotesTab } from './components/tabs/AllNotesTab';
import { PartyLedgerTab } from './components/tabs/PartyLedgerTab';
import { BalanceCalcTab } from './components/tabs/BalanceCalcTab';
import { ExpensesTab } from './components/tabs/ExpensesTab';
import { OnlinePaymentsTab } from './components/tabs/OnlinePaymentsTab';
import { ClosingRecordsTab } from './components/tabs/ClosingRecordsTab';
import { CreditTab } from './components/tabs/CreditTab';
import { RoznamchaTab } from './components/tabs/RoznamchaTab';
import { DenominationSheetTab } from './components/tabs/DenominationSheetTab';
import { BanksTab } from './components/tabs/BanksTab';

import { SettingsModal } from './components/modals/SettingsModal';
import { ResetModal } from './components/modals/ResetModal';
import { HistoryModal } from './components/modals/HistoryModal';
import { ReceiptModal } from './components/modals/ReceiptModal';
import { ShareModal } from './components/modals/ShareModal';
import { ScanClosingModal } from './components/modals/ScanClosingModal';
import { InstallGuideModal } from './components/modals/InstallGuideModal';

import { motion, AnimatePresence } from 'motion/react';

const AppContent: React.FC = () => {
  const { currentTab, setCurrentTab } = useRegister();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isScanOpen, setIsScanOpen] = useState(false);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none antialiased">
      {/* Top App Bar & Live KPI Pill Summary */}
      <Header
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenReset={() => setIsResetOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenShareModal={() => setIsShareOpen(true)}
        onOpenScanModal={() => setIsScanOpen(true)}
        onOpenInstallModal={() => setIsInstallGuideOpen(true)}
      />

      {/* Sticky Horizontal Tab Navigation */}
      <NavTabs />

      {/* Main Content Area with subtle Framer Motion tab transition */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-28">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 8, scale: 0.995 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.995 }}
            transition={{
              duration: 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {currentTab === 'tab-summary' && (
              <DashboardTab
                onOpenReceipt={() => setIsReceiptOpen(true)}
                onOpenScanModal={() => setIsScanOpen(true)}
                onOpenInstallModal={() => setIsInstallGuideOpen(true)}
              />
            )}
            {currentTab === 'tab-roznamcha' && (
              <RoznamchaTab onOpenScanModal={() => setIsScanOpen(true)} />
            )}
            {currentTab === 'tab-credit' && <CreditTab />}
            {currentTab === 'tab-major-notes' && <MajorNotesTab />}
            {currentTab === 'tab-all-notes' && <AllNotesTab />}
            {currentTab === 'tab-ledger-entries' && <PartyLedgerTab />}
            {currentTab === 'tab-daily-calc' && <BalanceCalcTab />}
            {currentTab === 'tab-expenses' && <ExpensesTab />}
            {currentTab === 'tab-online' && <OnlinePaymentsTab />}
            {currentTab === 'tab-denom-sheet' && <DenominationSheetTab />}
            {currentTab === 'tab-banks' && <BanksTab />}
            {(currentTab === 'tab-records' || currentTab === 'tab-closing-records') && (
              <ClosingRecordsTab
                onOpenScanModal={() => setIsScanOpen(true)}
                onOpenReceipt={() => setIsReceiptOpen(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modern Floating Bottom Dock for Mobile & Tablet */}
      <nav className="fixed bottom-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:w-[540px] z-30 bg-slate-900/90 backdrop-blur-xl border border-slate-800/90 rounded-2xl p-1.5 shadow-2xl shadow-black/80 ring-1 ring-white/5">
        <div className="grid grid-cols-6 gap-1 text-center">
          <button
            onClick={() => setCurrentTab('tab-summary')}
            className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-all ${
              currentTab === 'tab-summary' ? 'bg-emerald-500/15 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <span className="text-base leading-none">📊</span>
            <span className="text-[10px] mt-1 font-medium">Overview</span>
          </button>

          <button
            onClick={() => setCurrentTab('tab-credit')}
            className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-all ${
              currentTab === 'tab-credit' ? 'bg-indigo-500/15 text-indigo-400 font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <span className="text-base leading-none">💳</span>
            <span className="text-[10px] mt-1 font-medium">Credit (29)</span>
          </button>

          <button
            onClick={() => setCurrentTab('tab-all-notes')}
            className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-all ${
              currentTab === 'tab-all-notes' ? 'bg-emerald-500/15 text-emerald-400 font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <span className="text-base leading-none">🔢</span>
            <span className="text-[10px] mt-1 font-medium">Notes</span>
          </button>

          {/* Quick Scan Picture Modal Button */}
          <button
            onClick={() => setIsScanOpen(true)}
            className="py-1.5 rounded-xl flex flex-col items-center justify-center text-teal-400 hover:text-teal-300 font-bold transition-all active:scale-95 hover:bg-teal-500/10"
          >
            <span className="text-base leading-none">📷</span>
            <span className="text-[10px] mt-1 font-medium">Scan AI</span>
          </button>

          <button
            onClick={() => setCurrentTab('tab-records')}
            className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-all ${
              currentTab === 'tab-records' || currentTab === 'tab-closing-records' ? 'bg-sky-500/15 text-sky-400 font-bold' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <span className="text-base leading-none">📁</span>
            <span className="text-[10px] mt-1 font-medium">Records</span>
          </button>

          <button
            onClick={() => setIsShareOpen(true)}
            className="py-1.5 rounded-xl flex flex-col items-center justify-center text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 transition-all font-semibold"
          >
            <span className="text-base leading-none">📤</span>
            <span className="text-[10px] mt-1 font-medium">Share</span>
          </button>
        </div>
      </nav>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
      <ResetModal
        isOpen={isResetOpen}
        onClose={() => setIsResetOpen(false)}
      />
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
      />
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
      <ScanClosingModal
        isOpen={isScanOpen}
        onClose={() => setIsScanOpen(false)}
        onNavigateToRecords={() => setCurrentTab('tab-records')}
        onNavigateToRoznamcha={() => setCurrentTab('tab-roznamcha')}
      />
      <InstallGuideModal
        isOpen={isInstallGuideOpen}
        onClose={() => setIsInstallGuideOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <RegisterProvider>
      <AppContent />
    </RegisterProvider>
  );
}
