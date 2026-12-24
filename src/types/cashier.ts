export interface DenominationItem {
  value: number;
  label: string;
  count: number;
  color: string;
  bgGradient: string;
  textColor: string;
}

export type PartyTransactionType = 'recovery_in' | 'payment_out';

export interface PartyEntry {
  id: string;
  partyName: string;
  type: PartyTransactionType;
  amount: number;
  billNumber?: string;
  notes?: string;
  timestamp: string;
}

export type ExpenseCategory = 
  | 'tea_refreshment' 
  | 'utility_diesel' 
  | 'staff_wages' 
  | 'packaging_bags' 
  | 'cartage_transport' 
  | 'store_maintenance' 
  | 'miscellaneous';

export interface StoreExpense {
  id: string;
  voucherNumber?: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  paidTo?: string;
  timestamp: string;
}

export type OnlinePaymentMethod = 
  | 'meezan_bank' 
  | 'hbl' 
  | 'bank_alfalah' 
  | 'easypaisa' 
  | 'jazzcash' 
  | 'raast' 
  | 'pos_card' 
  | 'other_bank';

export interface OnlinePayment {
  id: string;
  customerName?: string;
  method: OnlinePaymentMethod;
  amount: number;
  referenceNumber: string;
  timestamp: string;
}

export interface StoreSettings {
  storeName: string;
  branchName: string;
  cashierName: string;
  phone: string;
  city: string;
}

export interface RoznamchaVendorPayment {
  id: string;
  index?: number;
  vendorName: string;
  amount: number;
  notes?: string;
}

export interface RoznamchaKhataItem {
  id: string;
  name: string;
  amount: number;
  notes?: string;
}

export interface RoznamchaClosingData {
  // 1: Last closing ledger amount (سابقہ میزان)
  lastClosingLedger: number;
  // 2: Amount written in green pen (cash room sale taken everyday)
  greenPenSale: number;
  // 4 & 8: Itemized vendor payments made during the day (left page)
  vendorPayments: RoznamchaVendorPayment[];
  // Optional direct total for Point 4/8
  manualVendorPaymentsTotal?: number;
  // 6: Khatay / Credit Info items & optional manual total
  khatayItems: RoznamchaKhataItem[];
  manualKhatayTotal?: number;
  // 7: Optional manual override for denomination total; otherwise uses physical notesCount total
  manualDenominationTotal?: number;
  // Optional slip values extracted by AI for audit comparison
  slipPoint3Total?: number;
  slipPoint4Total?: number;
  slipPoint5Balance?: number;
  slipPoint6KhatayTotal?: number;
  slipPoint7DenominationTotal?: number;
  baqayaAmount?: number;
}

export interface BankAmountEntry {
  id: string;
  bankName: string;
  amount: number;
  notes?: string;
  isDefault?: boolean;
}

export interface ClosingCalculationSnapshot {
  totalSale: number;
  totalExpenses: number;
  credits: number;
  denominationTotal: number;
  differenceAmount: number;
  point1LastLedger: number;
  point3TotalAvailable: number;
  point4VendorPayments: number;
  point5AfterPayments: number;
  theoreticalCash: number;
  variance: number;
  totalTurnover: number;
  calculatedAt: string;
}

export interface DailyRegisterState {
  id: string;
  date: string; // YYYY-MM-DD
  status: 'draft' | 'closed';
  previousCashBalance: number; // Opening float
  manualCashSaleOverride?: number; // Optional if cashier has external POS reading
  bankDeposit: number; // Cash deposited to bank from register today
  notesCount: {
    5000: number;
    1000: number;
    500: number;
    100: number;
    50: number;
    20: number;
    10: number;
    1: number;
    coins: number;
  };
  partyEntries: PartyEntry[];
  expenses: StoreExpense[];
  onlinePayments: OnlinePayment[];
  bankAmounts?: BankAmountEntry[];
  closingNotes?: string;
  updatedAt: string;
  // Saved daily closing calculation snapshot (Total Sale, Expenses, Credits, Denominations, Difference)
  closingSummary?: ClosingCalculationSnapshot;
  // Roznamcha Points 1-8 & Difference Amount audit data:
  roznamcha?: RoznamchaClosingData;
  // Picture scan & Daily Closing records metadata:
  scannedImageUrl?: string;
  isAiScanned?: boolean;
  sourceType?: 'manual' | 'ai_camera' | 'ai_upload';
  scannedSummaryHighlights?: string[];
  auditedBy?: string;
}

export interface RegisterBackupPayload {
  version: number;
  exportedAt: string;
  app: string;
  storeName: string;
  settings: StoreSettings;
  currentRegister: DailyRegisterState;
  history: DailyRegisterState[];
  creditAccounts?: CreditAccount[];
}

export type CreditAccountCategory =
  | 'customer_khata'
  | 'staff_advance'
  | 'society_mess'
  | 'supplier_advance'
  | 'other';

export interface CreditTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'credit_given' | 'payment_received';
  amount: number;
  notes?: string;
  billNumber?: string;
  recordedBy?: string;
  timestamp: string;
}

export interface CreditAccount {
  id: string;
  accountNumber: number; // 1 to 29+
  name: string;
  category: CreditAccountCategory;
  phone?: string;
  initialBalance: number;
  currentBalance: number;
  creditLimit?: number;
  notes?: string;
  lastUpdated: string;
  transactions: CreditTransaction[];
}

