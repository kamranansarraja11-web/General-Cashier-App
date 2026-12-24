import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  DailyRegisterState,
  StoreSettings,
  PartyEntry,
  StoreExpense,
  OnlinePayment,
  RegisterBackupPayload,
  CreditAccount,
  CreditTransaction,
  RoznamchaClosingData,
  RoznamchaVendorPayment,
  RoznamchaKhataItem,
  BankAmountEntry,
} from '../types/cashier';
import { RegisterCalculationResult } from '../utils/whatsappGenerator';
import { calculateRegisterSummary, buildClosingCalculationSnapshot } from '../utils/calculations';
import { INITIAL_29_CREDIT_ACCOUNTS } from '../utils/defaultCreditAccounts';

interface RegisterContextType {
  register: DailyRegisterState;
  settings: StoreSettings;
  calculations: RegisterCalculationResult;
  history: DailyRegisterState[];
  creditAccounts: CreditAccount[];
  totalCreditBalance: number;
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  updateSettings: (newSettings: Partial<StoreSettings>) => void;
  updateNoteCount: (denomination: keyof DailyRegisterState['notesCount'], count: number) => void;
  adjustNoteCount: (denomination: keyof DailyRegisterState['notesCount'], delta: number) => void;
  setAllNotesCount: (counts: DailyRegisterState['notesCount']) => void;
  setOpeningBalance: (amount: number) => void;
  setBankDeposit: (amount: number) => void;
  setManualSaleOverride: (amount?: number) => void;
  setClosingNotes: (notes: string) => void;
  addPartyEntry: (entry: Omit<PartyEntry, 'id' | 'timestamp'>) => void;
  deletePartyEntry: (id: string) => void;
  addExpense: (expense: Omit<StoreExpense, 'id' | 'timestamp'>) => void;
  deleteExpense: (id: string) => void;
  addOnlinePayment: (payment: Omit<OnlinePayment, 'id' | 'timestamp'>) => void;
  deleteOnlinePayment: (id: string) => void;
  resetRegister: () => void;
  loadDemoData: () => void;
  autoReconcileSale: () => void;
  saveDayToHistory: () => void;
  loadHistoryDay: (id: string) => void;
  deleteHistoryDay: (id: string) => void;
  changeDate: (newDate: string) => void;
  applyScannedData: (data: Partial<DailyRegisterState>, imagePreview?: string, summaryHighlights?: string[]) => void;
  saveScannedToHistory: (data: Partial<DailyRegisterState>, imagePreview?: string, summaryHighlights?: string[]) => void;
  updateHistoryDay: (id: string, updated: Partial<DailyRegisterState>) => void;
  clearAllHistory: () => void;
  addCreditTransaction: (
    accountId: string,
    tx: Omit<CreditTransaction, 'id' | 'timestamp'>,
    syncToRegister?: boolean
  ) => void;
  updateCreditAccount: (id: string, updates: Partial<CreditAccount>) => void;
  addCreditAccount: (
    account: Omit<CreditAccount, 'id' | 'accountNumber' | 'currentBalance' | 'transactions' | 'lastUpdated'>
  ) => void;
  deleteCreditAccount: (id: string) => void;
  resetCreditAccounts: () => void;
  exportBackupJSON: () => void;
  importBackupJSON: (
    rawJson: any,
    mode?: 'replace' | 'merge'
  ) => { success: boolean; message: string; historyCount: number; hasSettings: boolean; hasRegister: boolean };
  updateRoznamcha: (updates: Partial<RoznamchaClosingData>) => void;
  addRoznamchaVendorPayment: (payment: Omit<RoznamchaVendorPayment, 'id'>) => void;
  deleteRoznamchaVendorPayment: (id: string) => void;
  addRoznamchaKhataItem: (item: Omit<RoznamchaKhataItem, 'id'>) => void;
  deleteRoznamchaKhataItem: (id: string) => void;
  startNextDayRoznamcha: () => void;
  bankAmounts: BankAmountEntry[];
  totalBanksAmount: number;
  updateBankAmount: (id: string, amount: number, notes?: string) => void;
  addCustomBank: (bankName: string, amount?: number, notes?: string) => void;
  deleteCustomBank: (id: string) => void;
  clearAllBankAmounts: () => void;
}

export const createDefaultBankAmounts = (): BankAmountEntry[] => [
  { id: 'bank_meezan', bankName: 'Meezan Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_ubl', bankName: 'UBL Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_hbl', bankName: 'HBL Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_alhabib', bankName: 'Al Habib Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_allied', bankName: 'Allied Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_faisal', bankName: 'Faisal Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_mcb', bankName: 'MCB Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_bop', bankName: 'BOP Bank', amount: 0, notes: '', isDefault: true },
  { id: 'bank_alfalah', bankName: 'Bank Alfalah', amount: 0, notes: '', isDefault: true },
];

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Al-Madina Cash & Carry',
  branchName: 'Main Commercial Branch',
  cashierName: 'Muhammad Kamran',
  phone: '03001234567',
  city: 'Lahore, Pakistan',
};

const getTodayDateString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const createEmptyRegister = (date?: string): DailyRegisterState => ({
  id: `reg_${Date.now()}`,
  date: date || getTodayDateString(),
  status: 'draft',
  previousCashBalance: 0,
  manualCashSaleOverride: undefined,
  bankDeposit: 0,
  notesCount: {
    5000: 0,
    1000: 0,
    500: 0,
    100: 0,
    50: 0,
    20: 0,
    10: 0,
    1: 0,
    coins: 0,
  },
  partyEntries: [],
  expenses: [],
  onlinePayments: [],
  bankAmounts: createDefaultBankAmounts(),
  closingNotes: '',
  updatedAt: new Date().toISOString(),
});

const createDemoRegister = (): DailyRegisterState => ({
  id: `reg_demo_${Date.now()}`,
  date: getTodayDateString(),
  status: 'draft',
  previousCashBalance: 15000,
  manualCashSaleOverride: 432150,
  bankDeposit: 150000,
  notesCount: {
    5000: 42,    // 210,000
    1000: 165,   // 165,000
    500: 84,     // 42,000
    100: 95,     // 9,500
    50: 72,      // 3,600
    20: 45,      // 900
    10: 80,      // 800
    1: 150,      // 150
    coins: 200,  // 200 -> Total = 432,150
  },
  partyEntries: [
    {
      id: 'p1',
      partyName: 'Unilever Pakistan Dist.',
      type: 'payment_out',
      amount: 45000,
      billNumber: 'UL-8821',
      notes: 'Monthly Tea & Knorr Stock settlement',
      timestamp: '11:30 AM',
    },
    {
      id: 'p2',
      partyName: 'Haji Bashir Mart (Wholesale)',
      type: 'recovery_in',
      amount: 28500,
      billNumber: 'HB-409',
      notes: 'Previous rice & flour credit recovery',
      timestamp: '01:45 PM',
    },
    {
      id: 'p3',
      partyName: 'Nestlé Pakistan Supplier',
      type: 'payment_out',
      amount: 22000,
      billNumber: 'NST-310',
      notes: 'MilkPak 1L carton invoice',
      timestamp: '03:15 PM',
    },
    {
      id: 'p4',
      partyName: 'Gourmet Bakeries Udhar',
      type: 'recovery_in',
      amount: 12500,
      billNumber: 'GB-102',
      notes: 'Weekly khata cash recovery',
      timestamp: '05:20 PM',
    },
  ],
  expenses: [
    {
      id: 'e1',
      voucherNumber: 'EXP-01',
      title: 'Generator Diesel 10 Litres',
      category: 'utility_diesel',
      amount: 2900,
      paidTo: 'Total Parco Pump',
      timestamp: '10:15 AM',
    },
    {
      id: 'e2',
      voucherNumber: 'EXP-02',
      title: 'Store Staff Lunch & Evening Chai',
      category: 'tea_refreshment',
      amount: 1450,
      paidTo: 'Madina Hotel',
      timestamp: '02:00 PM',
    },
    {
      id: 'e3',
      voucherNumber: 'EXP-03',
      title: 'Cartage & Rickshaw for Dalda Oil Cartons',
      category: 'cartage_transport',
      amount: 1200,
      paidTo: 'Akram Loader',
      timestamp: '04:10 PM',
    },
    {
      id: 'e4',
      voucherNumber: 'EXP-04',
      title: 'Biodegradable Shopper Bags 4 Bundles',
      category: 'packaging_bags',
      amount: 3800,
      paidTo: 'Lahore Plastic Center',
      timestamp: '06:00 PM',
    },
  ],
  onlinePayments: [
    {
      id: 'op1',
      customerName: 'Chaudhry Tariq',
      method: 'meezan_bank',
      amount: 18500,
      referenceNumber: 'MZ-9844120',
      timestamp: '12:40 PM',
    },
    {
      id: 'op2',
      customerName: 'Dr. Ayesha',
      method: 'pos_card',
      amount: 12400,
      referenceNumber: 'HBL-POS-441',
      timestamp: '03:50 PM',
    },
    {
      id: 'op3',
      customerName: 'Kashif Ali',
      method: 'jazzcash',
      amount: 4200,
      referenceNumber: 'JC-881290',
      timestamp: '07:15 PM',
    },
  ],
  closingNotes: 'All cash drawer notes verified. Bank deposit handed to Manager for evening safe deposit.',
  updatedAt: new Date().toISOString(),
});

const getPastDateString = (daysAgo: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const createDemoHistory = (): DailyRegisterState[] => {
  const pastDays = [
    { daysAgo: 1, sales: 485000, expenses: 11500, p5k: 50, p1k: 180, p500: 95 },
    { daysAgo: 2, sales: 412000, expenses: 8400, p5k: 40, p1k: 160, p500: 84 },
    { daysAgo: 3, sales: 530000, expenses: 14200, p5k: 56, p1k: 200, p500: 90 },
    { daysAgo: 4, sales: 398000, expenses: 7900, p5k: 38, p1k: 155, p500: 75 },
    { daysAgo: 5, sales: 465000, expenses: 12800, p5k: 48, p1k: 175, p500: 82 },
    { daysAgo: 6, sales: 510000, expenses: 15600, p5k: 52, p1k: 195, p500: 88 },
  ];

  return pastDays.map((d) => ({
    id: `reg_hist_${d.daysAgo}`,
    date: getPastDateString(d.daysAgo),
    status: 'closed' as const,
    previousCashBalance: 15000,
    manualCashSaleOverride: d.sales,
    bankDeposit: 120000,
    notesCount: {
      5000: d.p5k,
      1000: d.p1k,
      500: d.p500,
      100: 80,
      50: 60,
      20: 30,
      10: 50,
      1: 100,
      coins: 100,
    },
    partyEntries: [
      {
        id: `p_hist_${d.daysAgo}_1`,
        partyName: 'National Foods Settlement',
        type: 'payment_out' as const,
        amount: 32000,
        billNumber: `NF-${d.daysAgo}01`,
        timestamp: '02:30 PM',
      },
    ],
    expenses: [
      {
        id: `e_hist_${d.daysAgo}_1`,
        voucherNumber: `EXP-H${d.daysAgo}`,
        title: 'Generator Fuel & Refreshments',
        category: 'utility_diesel' as const,
        amount: d.expenses,
        paidTo: 'Commercial Vendor',
        timestamp: '04:00 PM',
      },
    ],
    onlinePayments: [
      {
        id: `op_hist_${d.daysAgo}_1`,
        customerName: 'POS Machine Batch Settlement',
        method: 'pos_card' as const,
        amount: 24500,
        referenceNumber: `POS-${d.daysAgo}92`,
        timestamp: '07:00 PM',
      },
    ],
    closingNotes: 'Closed and audited successfully.',
    updatedAt: new Date().toISOString(),
  }));
};

const RegisterContext = createContext<RegisterContextType | undefined>(undefined);

export const RegisterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<string>('tab-summary');

  const [settings, setSettings] = useState<StoreSettings>(() => {
    try {
      const saved = localStorage.getItem('cashier_register_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [register, setRegister] = useState<DailyRegisterState>(() => {
    try {
      const saved = localStorage.getItem('cashier_current_register');
      if (saved) {
        return JSON.parse(saved);
      }
      return createDemoRegister();
    } catch {
      return createDemoRegister();
    }
  });

  const [history, setHistory] = useState<DailyRegisterState[]>(() => {
    try {
      const saved = localStorage.getItem('cashier_register_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: DailyRegisterState) =>
            item.closingSummary
              ? item
              : { ...item, closingSummary: buildClosingCalculationSnapshot(item) }
          );
        }
      }
      return createDemoHistory().map((item) => ({
        ...item,
        closingSummary: buildClosingCalculationSnapshot(item),
      }));
    } catch {
      return createDemoHistory().map((item) => ({
        ...item,
        closingSummary: buildClosingCalculationSnapshot(item),
      }));
    }
  });

  const [creditAccounts, setCreditAccounts] = useState<CreditAccount[]>(() => {
    try {
      const saved = localStorage.getItem('cashier_credit_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return INITIAL_29_CREDIT_ACCOUNTS;
    } catch {
      return INITIAL_29_CREDIT_ACCOUNTS;
    }
  });

  // Save register, settings, history and creditAccounts to localStorage
  useEffect(() => {
    try {
      const registerWithSnapshot: DailyRegisterState = {
        ...register,
        closingSummary: buildClosingCalculationSnapshot(register),
      };
      localStorage.setItem('cashier_current_register', JSON.stringify(registerWithSnapshot));
    } catch (e) {
      console.error('Failed to save register to localStorage', e);
    }
  }, [register]);

  useEffect(() => {
    try {
      localStorage.setItem('cashier_register_settings', JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem('cashier_register_history', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history', e);
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem('cashier_credit_accounts', JSON.stringify(creditAccounts));
    } catch (e) {
      console.error('Failed to save credit accounts', e);
    }
  }, [creditAccounts]);

  const totalCreditBalance = useMemo(() => {
    return creditAccounts.reduce((sum, acc) => sum + (acc.currentBalance > 0 ? acc.currentBalance : 0), 0);
  }, [creditAccounts]);

  // Normalized Bank Amounts (always preserves the 9 core banks + any custom banks)
  const bankAmounts = useMemo<BankAmountEntry[]>(() => {
    const existing = register.bankAmounts || [];
    const defaults = createDefaultBankAmounts();
    const byId = new Map(existing.map((b) => [b.id, b]));
    const mergedDefaults = defaults.map((def) => {
      const saved = byId.get(def.id);
      return saved ? { ...def, amount: Number(saved.amount) || 0, notes: saved.notes || '' } : def;
    });
    const customBanks = existing.filter((b) => !b.isDefault && !defaults.some((d) => d.id === b.id));
    return [...mergedDefaults, ...customBanks];
  }, [register.bankAmounts]);

  const totalBanksAmount = useMemo(() => {
    return bankAmounts.reduce((sum, b) => sum + (b.amount || 0), 0);
  }, [bankAmounts]);

  // Derived Calculations
  const calculations = useMemo<RegisterCalculationResult>(() => {
    return calculateRegisterSummary(register);
  }, [register]);

  const updateSettings = (newSettings: Partial<StoreSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const updateNoteCount = (denomination: keyof DailyRegisterState['notesCount'], count: number) => {
    setRegister(prev => ({
      ...prev,
      notesCount: {
        ...prev.notesCount,
        [denomination]: Math.max(0, count || 0),
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const adjustNoteCount = (denomination: keyof DailyRegisterState['notesCount'], delta: number) => {
    setRegister(prev => {
      const current = prev.notesCount[denomination] || 0;
      const next = Math.max(0, current + delta);
      return {
        ...prev,
        notesCount: {
          ...prev.notesCount,
          [denomination]: next,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const setAllNotesCount = (counts: DailyRegisterState['notesCount']) => {
    setRegister(prev => ({
      ...prev,
      notesCount: counts,
      updatedAt: new Date().toISOString(),
    }));
  };

  const setOpeningBalance = (amount: number) => {
    setRegister(prev => ({
      ...prev,
      previousCashBalance: Math.max(0, amount || 0),
      updatedAt: new Date().toISOString(),
    }));
  };

  const setBankDeposit = (amount: number) => {
    setRegister(prev => ({
      ...prev,
      bankDeposit: Math.max(0, amount || 0),
      updatedAt: new Date().toISOString(),
    }));
  };

  const setManualSaleOverride = (amount?: number) => {
    setRegister(prev => ({
      ...prev,
      manualCashSaleOverride: amount !== undefined ? Math.max(0, amount) : undefined,
      updatedAt: new Date().toISOString(),
    }));
  };

  const setClosingNotes = (notes: string) => {
    setRegister(prev => ({
      ...prev,
      closingNotes: notes,
      updatedAt: new Date().toISOString(),
    }));
  };

  const addPartyEntry = (entry: Omit<PartyEntry, 'id' | 'timestamp'>) => {
    const newEntry: PartyEntry = {
      ...entry,
      id: `party_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setRegister(prev => ({
      ...prev,
      partyEntries: [newEntry, ...prev.partyEntries],
      updatedAt: new Date().toISOString(),
    }));
  };

  const deletePartyEntry = (id: string) => {
    setRegister(prev => ({
      ...prev,
      partyEntries: prev.partyEntries.filter(p => p.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  };

  const addExpense = (expense: Omit<StoreExpense, 'id' | 'timestamp'>) => {
    const newExpense: StoreExpense = {
      ...expense,
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setRegister(prev => ({
      ...prev,
      expenses: [newExpense, ...prev.expenses],
      updatedAt: new Date().toISOString(),
    }));
  };

  const deleteExpense = (id: string) => {
    setRegister(prev => ({
      ...prev,
      expenses: prev.expenses.filter(e => e.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  };

  const addOnlinePayment = (payment: Omit<OnlinePayment, 'id' | 'timestamp'>) => {
    const newPayment: OnlinePayment = {
      ...payment,
      id: `op_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setRegister(prev => ({
      ...prev,
      onlinePayments: [newPayment, ...prev.onlinePayments],
      updatedAt: new Date().toISOString(),
    }));
  };

  const deleteOnlinePayment = (id: string) => {
    setRegister(prev => ({
      ...prev,
      onlinePayments: prev.onlinePayments.filter(o => o.id !== id),
      updatedAt: new Date().toISOString(),
    }));
  };

  const resetRegister = () => {
    setRegister(createEmptyRegister(register.date));
  };

  const loadDemoData = () => {
    setRegister(createDemoRegister());
    setHistory(createDemoHistory());
  };

  // Reconcile POS cash sale to match physical cash or reverse
  const autoReconcileSale = () => {
    // Equation:
    // Physical = Opening + Sale + Recv - Exp - Pay - BankDeposit
    // Sale = Physical - Opening - Recv + Exp + Pay + BankDeposit
    const targetSale = Math.max(
      0,
      calculations.physicalCash -
      calculations.openingBalance -
      calculations.partyRecoveryTotal +
      calculations.expensesTotal +
      calculations.partyPaymentTotal +
      calculations.bankDeposit
    );
    setManualSaleOverride(targetSale);
  };

  const withClosingSnapshot = (reg: DailyRegisterState): DailyRegisterState => ({
    ...reg,
    closingSummary: buildClosingCalculationSnapshot(reg),
  });

  const upsertHistoryRecord = (
    prevHistory: DailyRegisterState[],
    record: DailyRegisterState
  ): DailyRegisterState[] => {
    const filtered = prevHistory.filter((h) => h.id !== record.id && h.date !== record.date);
    return [record, ...filtered].sort((a, b) => b.date.localeCompare(a.date));
  };

  const saveDayToHistory = () => {
    const archivedRecord = withClosingSnapshot({
      ...register,
      status: 'closed',
      updatedAt: new Date().toISOString(),
    });
    setRegister((prev) => ({
      ...prev,
      closingSummary: archivedRecord.closingSummary,
    }));
    setHistory((prev) => upsertHistoryRecord(prev, archivedRecord));
  };

  const loadHistoryDay = (id: string) => {
    const found = history.find(h => h.id === id);
    if (found) {
      setRegister(found);
    }
  };

  const deleteHistoryDay = (id: string) => {
    setHistory(prev => prev.filter(h => h.id !== id));
  };

  const changeDate = (newDate: string) => {
    setRegister(prev => ({
      ...prev,
      date: newDate,
      updatedAt: new Date().toISOString(),
    }));
  };

  const applyScannedData = (
    data: Partial<DailyRegisterState>,
    imagePreview?: string,
    summaryHighlights?: string[]
  ) => {
    const mergedNotes = {
      5000: data.notesCount?.[5000] ?? register.notesCount[5000],
      1000: data.notesCount?.[1000] ?? register.notesCount[1000],
      500: data.notesCount?.[500] ?? register.notesCount[500],
      100: data.notesCount?.[100] ?? register.notesCount[100],
      50: data.notesCount?.[50] ?? register.notesCount[50],
      20: data.notesCount?.[20] ?? register.notesCount[20],
      10: data.notesCount?.[10] ?? register.notesCount[10],
      1: data.notesCount?.[1] ?? register.notesCount[1],
      coins: data.notesCount?.coins ?? register.notesCount.coins,
    };

    const newPartyEntries = (data.partyEntries && data.partyEntries.length > 0)
      ? data.partyEntries.map((p, idx) => ({
          ...p,
          id: p.id || `scanned_party_${Date.now()}_${idx}`,
          timestamp: p.timestamp || 'Slip Rec',
        }))
      : register.partyEntries;

    const newExpenses = (data.expenses && data.expenses.length > 0)
      ? data.expenses.map((e, idx) => ({
          ...e,
          id: e.id || `scanned_exp_${Date.now()}_${idx}`,
          timestamp: e.timestamp || 'Slip Rec',
        }))
      : register.expenses;

    const newOnline = (data.onlinePayments && data.onlinePayments.length > 0)
      ? data.onlinePayments.map((o, idx) => ({
          ...o,
          id: o.id || `scanned_op_${Date.now()}_${idx}`,
          timestamp: o.timestamp || 'Slip Rec',
        }))
      : register.onlinePayments;

    const newRoznamcha: RoznamchaClosingData | undefined = data.roznamcha
      ? {
          lastClosingLedger: data.roznamcha.lastClosingLedger ?? register.roznamcha?.lastClosingLedger ?? 0,
          greenPenSale: data.roznamcha.greenPenSale ?? register.roznamcha?.greenPenSale ?? 0,
          vendorPayments: data.roznamcha.vendorPayments || register.roznamcha?.vendorPayments || [],
          manualVendorPaymentsTotal: data.roznamcha.manualVendorPaymentsTotal,
          khatayItems: data.roznamcha.khatayItems || register.roznamcha?.khatayItems || [],
          manualKhatayTotal: data.roznamcha.manualKhatayTotal,
          manualDenominationTotal: data.roznamcha.manualDenominationTotal,
          slipPoint3Total: data.roznamcha.slipPoint3Total,
          slipPoint4Total: data.roznamcha.slipPoint4Total,
          slipPoint5Balance: data.roznamcha.slipPoint5Balance,
          slipPoint6KhatayTotal: data.roznamcha.slipPoint6KhatayTotal,
          slipPoint7DenominationTotal: data.roznamcha.slipPoint7DenominationTotal,
          baqayaAmount: data.roznamcha.baqayaAmount,
        }
      : register.roznamcha;

    const updatedActiveRegister = withClosingSnapshot({
      ...register,
      date: data.date && data.date.trim() ? data.date : register.date,
      previousCashBalance: data.previousCashBalance !== undefined ? data.previousCashBalance : register.previousCashBalance,
      manualCashSaleOverride: data.manualCashSaleOverride !== undefined ? data.manualCashSaleOverride : register.manualCashSaleOverride,
      bankDeposit: data.bankDeposit !== undefined ? data.bankDeposit : register.bankDeposit,
      notesCount: mergedNotes,
      partyEntries: newPartyEntries,
      expenses: newExpenses,
      onlinePayments: newOnline,
      roznamcha: newRoznamcha,
      closingNotes: data.closingNotes || register.closingNotes,
      scannedImageUrl: imagePreview || register.scannedImageUrl,
      isAiScanned: true,
      sourceType: 'ai_upload',
      scannedSummaryHighlights: summaryHighlights || register.scannedSummaryHighlights,
      updatedAt: new Date().toISOString(),
    });

    setRegister(updatedActiveRegister);
    // Automatically persist daily calculation snapshot (Total Sale, Expenses, Credits, Denominations, Difference) into history
    setHistory((prev) =>
      upsertHistoryRecord(prev, {
        ...updatedActiveRegister,
        status: 'closed',
      })
    );
  };

  const saveScannedToHistory = (
    data: Partial<DailyRegisterState>,
    imagePreview?: string,
    summaryHighlights?: string[]
  ) => {
    const targetDate = data.date && data.date.trim() ? data.date : getTodayDateString();
    const newRecord = withClosingSnapshot({
      id: `reg_scanned_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: targetDate,
      status: 'closed',
      previousCashBalance: data.previousCashBalance || 0,
      manualCashSaleOverride: data.manualCashSaleOverride,
      bankDeposit: data.bankDeposit || 0,
      notesCount: {
        5000: data.notesCount?.[5000] || 0,
        1000: data.notesCount?.[1000] || 0,
        500: data.notesCount?.[500] || 0,
        100: data.notesCount?.[100] || 0,
        50: data.notesCount?.[50] || 0,
        20: data.notesCount?.[20] || 0,
        10: data.notesCount?.[10] || 0,
        1: data.notesCount?.[1] || 0,
        coins: data.notesCount?.coins || 0,
      },
      partyEntries: (data.partyEntries || []).map((p, idx) => ({
        ...p,
        id: p.id || `scanned_party_${Date.now()}_${idx}`,
        timestamp: p.timestamp || 'Slip Rec',
      })),
      expenses: (data.expenses || []).map((e, idx) => ({
        ...e,
        id: e.id || `scanned_exp_${Date.now()}_${idx}`,
        timestamp: e.timestamp || 'Slip Rec',
      })),
      onlinePayments: (data.onlinePayments || []).map((o, idx) => ({
        ...o,
        id: o.id || `scanned_op_${Date.now()}_${idx}`,
        timestamp: o.timestamp || 'Slip Rec',
      })),
      roznamcha: data.roznamcha,
      closingNotes: data.closingNotes || 'Scanned and archived directly from paper register photo.',
      scannedImageUrl: imagePreview,
      isAiScanned: true,
      sourceType: 'ai_upload',
      scannedSummaryHighlights: summaryHighlights,
      updatedAt: new Date().toISOString(),
    });

    setHistory((prev) => upsertHistoryRecord(prev, newRecord));
  };

  const updateHistoryDay = (id: string, updated: Partial<DailyRegisterState>) => {
    setHistory(prev =>
      prev.map(item =>
        item.id === id
          ? withClosingSnapshot({ ...item, ...updated, updatedAt: new Date().toISOString() })
          : item
      )
    );
  };

  const clearAllHistory = () => {
    setHistory([]);
  };

  const addCreditTransaction = (
    accountId: string,
    tx: Omit<CreditTransaction, 'id' | 'timestamp'>,
    syncToRegister = false
  ) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newTx: CreditTransaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp,
    };

    let targetAccountName = '';
    let targetAccountNumber = 0;

    setCreditAccounts(prev =>
      prev.map(acc => {
        if (acc.id === accountId) {
          targetAccountName = acc.name;
          targetAccountNumber = acc.accountNumber;
          const delta = tx.type === 'credit_given' ? tx.amount : -tx.amount;
          const nextBal = acc.currentBalance + delta;
          return {
            ...acc,
            currentBalance: nextBal,
            lastUpdated: timestamp,
            transactions: [newTx, ...acc.transactions],
          };
        }
        return acc;
      })
    );

    // If payment was received in cash and cashier requested to sync with register:
    if (syncToRegister && tx.type === 'payment_received' && tx.amount > 0) {
      addPartyEntry({
        partyName: targetAccountName || 'Credit Customer Recovery',
        type: 'recovery_in',
        amount: tx.amount,
        billNumber: tx.billNumber || undefined,
        notes: tx.notes || `Credit Recovery for Account #${targetAccountNumber || ''}`,
      });
    }
  };

  const updateCreditAccount = (id: string, updates: Partial<CreditAccount>) => {
    setCreditAccounts(prev =>
      prev.map(acc => (acc.id === id ? { ...acc, ...updates, lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : acc))
    );
  };

  const addCreditAccount = (
    account: Omit<CreditAccount, 'id' | 'accountNumber' | 'currentBalance' | 'transactions' | 'lastUpdated'>
  ) => {
    const newAccountNum = creditAccounts.length > 0 ? Math.max(...creditAccounts.map(a => a.accountNumber)) + 1 : 1;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newAccount: CreditAccount = {
      ...account,
      id: `cred_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      accountNumber: newAccountNum,
      currentBalance: account.initialBalance || 0,
      lastUpdated: timestamp,
      transactions: account.initialBalance > 0 ? [
        {
          id: `tx_init_${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: 'credit_given',
          amount: account.initialBalance,
          notes: 'Opening Khata Balance',
          timestamp,
        }
      ] : [],
    };

    setCreditAccounts(prev => [...prev, newAccount]);
  };

  const deleteCreditAccount = (id: string) => {
    setCreditAccounts(prev => prev.filter(acc => acc.id !== id));
  };

  const resetCreditAccounts = () => {
    setCreditAccounts(INITIAL_29_CREDIT_ACCOUNTS);
  };

  const normalizeRegisterState = (raw: any): DailyRegisterState => {
    const notesCount = raw?.notesCount || {};
    const base: DailyRegisterState = {
      id: raw?.id || `reg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      date: raw?.date || getTodayDateString(),
      status: raw?.status === 'closed' ? 'closed' : 'draft',
      previousCashBalance: Number(raw?.previousCashBalance) || 0,
      manualCashSaleOverride: raw?.manualCashSaleOverride !== undefined ? Number(raw.manualCashSaleOverride) : undefined,
      bankDeposit: Number(raw?.bankDeposit) || 0,
      notesCount: {
        5000: Number(notesCount[5000]) || 0,
        1000: Number(notesCount[1000]) || 0,
        500: Number(notesCount[500]) || 0,
        100: Number(notesCount[100]) || 0,
        50: Number(notesCount[50]) || 0,
        20: Number(notesCount[20]) || 0,
        10: Number(notesCount[10]) || 0,
        1: Number(notesCount[1]) || 0,
        coins: Number(notesCount.coins) || 0,
      },
      partyEntries: Array.isArray(raw?.partyEntries) ? raw.partyEntries : [],
      expenses: Array.isArray(raw?.expenses) ? raw.expenses : [],
      onlinePayments: Array.isArray(raw?.onlinePayments) ? raw.onlinePayments : [],
      bankAmounts: Array.isArray(raw?.bankAmounts) ? raw.bankAmounts : undefined,
      closingNotes: raw?.closingNotes || '',
      updatedAt: raw?.updatedAt || new Date().toISOString(),
      closingSummary: raw?.closingSummary || undefined,
      roznamcha: raw?.roznamcha || undefined,
      isAiScanned: Boolean(raw?.isAiScanned),
      scannedImageUrl: raw?.scannedImageUrl || undefined,
      sourceType: raw?.sourceType || 'manual',
      scannedSummaryHighlights: Array.isArray(raw?.scannedSummaryHighlights) ? raw.scannedSummaryHighlights : undefined,
      auditedBy: raw?.auditedBy || undefined,
    };
    return base.closingSummary ? base : withClosingSnapshot(base);
  };

  const normalizeSettings = (raw: any): StoreSettings => ({
    storeName: raw?.storeName || DEFAULT_SETTINGS.storeName,
    branchName: raw?.branchName || '',
    cashierName: raw?.cashierName || DEFAULT_SETTINGS.cashierName,
    phone: raw?.phone || DEFAULT_SETTINGS.phone,
    city: raw?.city || DEFAULT_SETTINGS.city,
  });

  const exportBackupJSON = (): void => {
    const payload: RegisterBackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      app: 'General Cashier Daily Store Register',
      storeName: settings.storeName,
      settings,
      currentRegister: register,
      history,
      creditAccounts,
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const cleanStore = (settings.storeName || 'Store').replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 25);
    const dateStr = register.date || new Date().toISOString().split('T')[0];

    const link = document.createElement('a');
    link.href = url;
    link.download = `Cashier_Backup_${cleanStore}_${dateStr}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importBackupJSON = (
    rawJson: any,
    mode: 'replace' | 'merge' = 'replace'
  ): { success: boolean; message: string; historyCount: number; hasSettings: boolean; hasRegister: boolean } => {
    try {
      const parsed = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
      if (!parsed || typeof parsed !== 'object') {
        return {
          success: false,
          message: 'Invalid JSON file: Expected a valid JSON object or array.',
          historyCount: 0,
          hasSettings: false,
          hasRegister: false,
        };
      }

      let importedSettings: StoreSettings | null = null;
      let importedRegister: DailyRegisterState | null = null;
      let importedHistory: DailyRegisterState[] = [];
      let importedCreditAccounts: CreditAccount[] = [];

      // 1. Standard structured backup payload
      if (parsed.settings && typeof parsed.settings === 'object') {
        importedSettings = normalizeSettings(parsed.settings);
      }

      if (parsed.currentRegister && typeof parsed.currentRegister === 'object') {
        importedRegister = normalizeRegisterState(parsed.currentRegister);
      } else if (parsed.register && typeof parsed.register === 'object') {
        importedRegister = normalizeRegisterState(parsed.register);
      }

      if (Array.isArray(parsed.history)) {
        importedHistory = parsed.history.map(normalizeRegisterState);
      }

      if (Array.isArray(parsed.creditAccounts)) {
        importedCreditAccounts = parsed.creditAccounts;
      }

      // 2. Direct array format (history records only)
      if (Array.isArray(parsed) && parsed.length > 0) {
        importedHistory = parsed.map(normalizeRegisterState);
      }

      // 3. Direct single register format
      if (!importedRegister && importedHistory.length === 0 && (parsed.notesCount || parsed.date)) {
        importedRegister = normalizeRegisterState(parsed);
      }

      if (!importedSettings && !importedRegister && importedHistory.length === 0 && importedCreditAccounts.length === 0) {
        return {
          success: false,
          message: 'No recognizable register data or settings found in this backup file.',
          historyCount: 0,
          hasSettings: false,
          hasRegister: false,
        };
      }

      // Apply settings
      if (importedSettings) {
        setSettings(importedSettings);
      }

      // Apply active register
      if (importedRegister) {
        setRegister(importedRegister);
      }

      // Apply credit accounts
      if (importedCreditAccounts.length > 0) {
        setCreditAccounts(importedCreditAccounts);
      }

      // Apply history
      if (importedHistory.length > 0) {
        if (mode === 'merge') {
          setHistory(prev => {
            const map = new Map<string, DailyRegisterState>();
            // Keep existing records
            prev.forEach(item => map.set(item.date, item));
            // Overwrite or append with imported records
            importedHistory.forEach(item => map.set(item.date, item));
            return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
          });
        } else {
          setHistory(importedHistory);
        }
      }

      const count = importedHistory.length;
      const details = [
        importedSettings ? 'Store settings updated' : null,
        importedRegister ? 'Active day register restored' : null,
        count > 0 ? `${count} historical closing records ${mode === 'merge' ? 'merged' : 'restored'}` : null,
        importedCreditAccounts.length > 0 ? `${importedCreditAccounts.length} credit accounts restored` : null,
      ]
        .filter(Boolean)
        .join(', ');

      return {
        success: true,
        message: `Backup imported successfully (${details}).`,
        historyCount: count,
        hasSettings: Boolean(importedSettings),
        hasRegister: Boolean(importedRegister),
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Failed to parse JSON file: ${err?.message || 'Syntax error'}`,
        historyCount: 0,
        hasSettings: false,
        hasRegister: false,
      };
    }
  };


  const updateRoznamcha = (updates: Partial<RoznamchaClosingData>) => {
    setRegister(prev => {
      const currentRoz: RoznamchaClosingData = prev.roznamcha || {
        lastClosingLedger: prev.previousCashBalance || 0,
        greenPenSale: prev.manualCashSaleOverride || 0,
        vendorPayments: [],
        khatayItems: [],
      };
      return {
        ...prev,
        roznamcha: {
          ...currentRoz,
          ...updates,
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const addRoznamchaVendorPayment = (payment: Omit<RoznamchaVendorPayment, 'id'>) => {
    setRegister(prev => {
      const currentRoz: RoznamchaClosingData = prev.roznamcha || {
        lastClosingLedger: prev.previousCashBalance || 0,
        greenPenSale: prev.manualCashSaleOverride || 0,
        vendorPayments: [],
        khatayItems: [],
      };
      const newItem: RoznamchaVendorPayment = {
        ...payment,
        id: `rv_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        index: payment.index || currentRoz.vendorPayments.length + 1,
      };
      return {
        ...prev,
        roznamcha: {
          ...currentRoz,
          manualVendorPaymentsTotal: undefined,
          vendorPayments: [...currentRoz.vendorPayments, newItem],
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const deleteRoznamchaVendorPayment = (id: string) => {
    setRegister(prev => {
      if (!prev.roznamcha) return prev;
      return {
        ...prev,
        roznamcha: {
          ...prev.roznamcha,
          manualVendorPaymentsTotal: undefined,
          vendorPayments: prev.roznamcha.vendorPayments.filter(v => v.id !== id),
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const addRoznamchaKhataItem = (item: Omit<RoznamchaKhataItem, 'id'>) => {
    setRegister(prev => {
      const currentRoz: RoznamchaClosingData = prev.roznamcha || {
        lastClosingLedger: prev.previousCashBalance || 0,
        greenPenSale: prev.manualCashSaleOverride || 0,
        vendorPayments: [],
        khatayItems: [],
      };
      const newItem: RoznamchaKhataItem = {
        ...item,
        id: `rk_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      };
      return {
        ...prev,
        roznamcha: {
          ...currentRoz,
          manualKhatayTotal: undefined,
          khatayItems: [...currentRoz.khatayItems, newItem],
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const deleteRoznamchaKhataItem = (id: string) => {
    setRegister(prev => {
      if (!prev.roznamcha) return prev;
      return {
        ...prev,
        roznamcha: {
          ...prev.roznamcha,
          manualKhatayTotal: undefined,
          khatayItems: prev.roznamcha.khatayItems.filter(k => k.id !== id),
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const startNextDayRoznamcha = () => {
    // Archive current day with full calculation snapshot first, then open tomorrow carrying Point 5 forward as Point 1
    const archivedToday = withClosingSnapshot({
      ...register,
      status: 'closed',
      updatedAt: new Date().toISOString(),
    });
    const closingPoint5 = archivedToday.closingSummary?.point5AfterPayments ?? calculations.roznamcha.point5AfterPayments;
    setHistory((prev) => upsertHistoryRecord(prev, archivedToday));

    const d = new Date(register.date || getTodayDateString());
    d.setDate(d.getDate() + 1);
    const nextDate = d.toISOString().split('T')[0];

    const nextReg = createEmptyRegister(nextDate);
    nextReg.previousCashBalance = closingPoint5;
    nextReg.roznamcha = {
      lastClosingLedger: closingPoint5,
      greenPenSale: 0,
      vendorPayments: [],
      khatayItems: register.roznamcha?.khatayItems || [],
      manualKhatayTotal: register.roznamcha?.manualKhatayTotal,
    };
    setRegister(nextReg);
  };

  const updateBankAmount = (id: string, amount: number, notes?: string) => {
    setRegister((prev) => {
      const defaults = createDefaultBankAmounts();
      const existing = prev.bankAmounts && prev.bankAmounts.length > 0 ? prev.bankAmounts : defaults;
      const byId = new Map(existing.map((b) => [b.id, b]));
      const baseList = [
        ...defaults.map((def) => byId.get(def.id) || def),
        ...existing.filter((b) => !b.isDefault && !defaults.some((d) => d.id === b.id)),
      ];
      const nextList = baseList.map((b) =>
        b.id === id
          ? {
              ...b,
              amount: Math.max(0, amount || 0),
              notes: notes !== undefined ? notes : b.notes,
            }
          : b
      );
      return {
        ...prev,
        bankAmounts: nextList,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const addCustomBank = (bankName: string, amount = 0, notes = '') => {
    const cleanName = bankName.trim();
    if (!cleanName) return;
    setRegister((prev) => {
      const defaults = createDefaultBankAmounts();
      const existing = prev.bankAmounts && prev.bankAmounts.length > 0 ? prev.bankAmounts : defaults;
      const newEntry: BankAmountEntry = {
        id: `bank_custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        bankName: cleanName,
        amount: Math.max(0, amount || 0),
        notes: notes.trim(),
        isDefault: false,
      };
      return {
        ...prev,
        bankAmounts: [...existing, newEntry],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const deleteCustomBank = (id: string) => {
    setRegister((prev) => {
      if (!prev.bankAmounts) return prev;
      return {
        ...prev,
        bankAmounts: prev.bankAmounts.filter((b) => b.isDefault || b.id !== id),
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const clearAllBankAmounts = () => {
    setRegister((prev) => {
      const defaults = createDefaultBankAmounts();
      const existing = prev.bankAmounts || defaults;
      return {
        ...prev,
        bankAmounts: existing.map((b) => ({ ...b, amount: 0, notes: '' })),
        updatedAt: new Date().toISOString(),
      };
    });
  };

  return (
    <RegisterContext.Provider
      value={{
        register,
        settings,
        calculations,
        history,
        creditAccounts,
        totalCreditBalance,
        currentTab,
        setCurrentTab,
        updateSettings,
        updateNoteCount,
        adjustNoteCount,
        setAllNotesCount,
        setOpeningBalance,
        setBankDeposit,
        setManualSaleOverride,
        setClosingNotes,
        addPartyEntry,
        deletePartyEntry,
        addExpense,
        deleteExpense,
        addOnlinePayment,
        deleteOnlinePayment,
        resetRegister,
        loadDemoData,
        autoReconcileSale,
        saveDayToHistory,
        loadHistoryDay,
        deleteHistoryDay,
        changeDate,
        applyScannedData,
        saveScannedToHistory,
        updateHistoryDay,
        clearAllHistory,
        addCreditTransaction,
        updateCreditAccount,
        addCreditAccount,
        deleteCreditAccount,
        resetCreditAccounts,
        exportBackupJSON,
        importBackupJSON,
        updateRoznamcha,
        addRoznamchaVendorPayment,
        deleteRoznamchaVendorPayment,
        addRoznamchaKhataItem,
        deleteRoznamchaKhataItem,
        startNextDayRoznamcha,
        bankAmounts,
        totalBanksAmount,
        updateBankAmount,
        addCustomBank,
        deleteCustomBank,
        clearAllBankAmounts,
      }}
    >
      {children}
    </RegisterContext.Provider>
  );
};

export const useRegister = () => {
  const context = useContext(RegisterContext);
  if (!context) {
    throw new Error('useRegister must be used within a RegisterProvider');
  }
  return context;
};
