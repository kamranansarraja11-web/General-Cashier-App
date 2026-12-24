import { DailyRegisterState, StoreSettings } from '../types/cashier';
import { formatPKR, formatDateDisplay, getCategoryLabel, getPaymentMethodLabel } from './formatters';

export interface RoznamchaCalculationSummary {
  point1LastLedger: number;
  point2GreenPenSale: number;
  point3TotalAvailable: number;
  point4VendorPayments: number;
  point5AfterPayments: number;
  point6KhatayTotal: number;
  point7DenominationTotal: number;
  point8VendorTotal: number;
  afterKhatayRemaining: number;
  differenceAmount: number;
}

export interface RegisterCalculationResult {
  majorTotal: number;
  majorPieces: number;
  allNotesTotal: number;
  allNotesPieces: number;
  cashSaleAmount: number;
  partyRecoveryTotal: number;
  partyPaymentTotal: number;
  netPartyFlow: number;
  expensesTotal: number;
  onlinePaymentsTotal: number;
  bankDeposit: number;
  openingBalance: number;
  theoreticalCash: number;
  physicalCash: number;
  variance: number;
  isBalanced: boolean;
  totalTurnover: number;
  roznamcha: RoznamchaCalculationSummary;
}

export const generateWhatsAppReportText = (
  reg: DailyRegisterState,
  calc: RegisterCalculationResult,
  settings: StoreSettings
): string => {
  const dateFormatted = formatDateDisplay(reg.date);

  let text = `*🏪 ${settings.storeName.toUpperCase()}*\n`;
  if (settings.branchName) text += `📍 Branch: ${settings.branchName}\n`;
  text += `📅 Date: ${dateFormatted}\n`;
  text += `👤 Cashier: ${settings.cashierName || 'General Cashier'}\n`;
  text += `══════════════════════\n`;
  text += `*📊 DAILY REGISTER SUMMARY (PKR)*\n`;
  text += `══════════════════════\n\n`;

  // 1. Key Totals
  if (reg.isAiScanned) {
    text += `📸 *Audit Source:* Scanned from Picture/Paper Chit (AI Vision)\n\n`;
  }
  text += `💵 *Gross Cash Sale:* ${formatPKR(calc.cashSaleAmount)}\n`;
  text += `💳 *Online/Card Sale:* ${formatPKR(calc.onlinePaymentsTotal)}\n`;
  text += `💰 *TOTAL STORE TURNOVER:* ${formatPKR(calc.totalTurnover)}\n\n`;

  // 2. Denomination Breakdown
  text += `*🔢 CURRENCY BREAKDOWN (Physical Count):*\n`;
  const nc = reg.notesCount;
  if (nc[5000]) text += `• Rs 5,000 x ${nc[5000]} = ${formatPKR(nc[5000] * 5000)}\n`;
  if (nc[1000]) text += `• Rs 1,000 x ${nc[1000]} = ${formatPKR(nc[1000] * 1000)}\n`;
  if (nc[500]) text += `• Rs 500 x ${nc[500]} = ${formatPKR(nc[500] * 500)}\n`;
  if (nc[100]) text += `• Rs 100 x ${nc[100]} = ${formatPKR(nc[100] * 100)}\n`;
  if (nc[50]) text += `• Rs 50 x ${nc[50]} = ${formatPKR(nc[50] * 50)}\n`;
  if (nc[20]) text += `• Rs 20 x ${nc[20]} = ${formatPKR(nc[20] * 20)}\n`;
  if (nc[10]) text += `• Rs 10 x ${nc[10]} = ${formatPKR(nc[10] * 10)}\n`;
  if (nc[1]) text += `• Rs 1 x ${nc[1]} = ${formatPKR(nc[1] * 1)}\n`;
  if (nc.coins) text += `• Coins/Others: ${formatPKR(nc.coins)}\n`;
  text += `👉 *Total Physical Cash:* ${formatPKR(calc.physicalCash)} (${calc.allNotesPieces} notes/coins)\n`;
  text += `👉 *Major Denominations (5k-Rs.1):* ${formatPKR(calc.majorTotal)} (${calc.majorPieces} items)\n\n`;

  // 3. Balance Equation
  text += `*⚖️ CASH EQUATION & RECONCILIATION:*\n`;
  text += `• Opening / Prev Float: +${formatPKR(calc.openingBalance)}\n`;
  text += `• Today's Cash Sale: +${formatPKR(calc.cashSaleAmount)}\n`;
  if (calc.partyRecoveryTotal > 0) {
    text += `• Party Recoveries (IN): +${formatPKR(calc.partyRecoveryTotal)}\n`;
  }
  if (calc.expensesTotal > 0) {
    text += `• Store Expenses (OUT): -${formatPKR(calc.expensesTotal)}\n`;
  }
  if (calc.partyPaymentTotal > 0) {
    text += `• Supplier Payments (OUT): -${formatPKR(calc.partyPaymentTotal)}\n`;
  }
  if (calc.bankDeposit > 0) {
    text += `• Bank Deposit / Drop: -${formatPKR(calc.bankDeposit)}\n`;
  }
  text += `──────────────────────\n`;
  text += `📋 *Expected Ledger Cash:* ${formatPKR(calc.theoreticalCash)}\n`;
  text += `💵 *Actual Physical Cash:* ${formatPKR(calc.physicalCash)}\n`;

  if (calc.variance === 0) {
    text += `✅ *STATUS: PERFECTLY BALANCED (Rs. 0)*\n\n`;
  } else if (calc.variance > 0) {
    text += `⚠️ *STATUS: EXCESS CASH (+${formatPKR(calc.variance)})*\n\n`;
  } else {
    text += `🚨 *STATUS: CASH SHORTAGE (${formatPKR(calc.variance)})*\n\n`;
  }

  // 3b. Roznamcha Daily Closing Audit (Points 1-8 & Difference Amount)
  if (
    reg.roznamcha ||
    calc.roznamcha.point1LastLedger > 0 ||
    calc.roznamcha.point2GreenPenSale > 0
  ) {
    const r = calc.roznamcha;
    text += `*📒 ROZNAMCHA AUDIT (POINTS 1–8):*\n`;
    text += `1. Last Closing Ledger: ${formatPKR(r.point1LastLedger)}\n`;
    text += `2. Green Pen Sale (+): ${formatPKR(r.point2GreenPenSale)}\n`;
    text += `3. Total (1 + 2): ${formatPKR(r.point3TotalAvailable)}\n`;
    text += `4/8. Vendor Payments (-): ${formatPKR(r.point4VendorPayments)}\n`;
    text += `5. Net After Vendors (3 - 4): ${formatPKR(r.point5AfterPayments)}\n`;
    text += `6. Khatay / Credit Info (-): ${formatPKR(r.point6KhatayTotal)}\n`;
    text += `7. Denomination Notes Total (-): ${formatPKR(r.point7DenominationTotal)}\n`;
    text += `──────────────────────\n`;
    text += `🔍 *DIFFERENCE AMOUNT (5 - 6 - 7):* ${formatPKR(r.differenceAmount)}${
      r.differenceAmount === 0
        ? ' ✅ Balanced'
        : r.differenceAmount > 0
        ? ' 🚨 Cash Short / Worry Amount'
        : ' ⚠️ Excess Cash'
    }\n\n`;
  }

  // 4. Party Entries
  if (reg.partyEntries.length > 0) {
    text += `*👤 PARTY LEDGER (${reg.partyEntries.length} Entries):*\n`;
    reg.partyEntries.forEach((p, idx) => {
      const typeTag = p.type === 'recovery_in' ? '🟢 RECOVERY' : '🔴 PAYMENT';
      text += `${idx + 1}. [${typeTag}] ${p.partyName}: ${formatPKR(p.amount)}${p.billNumber ? ` (Ref: ${p.billNumber})` : ''}\n`;
    });
    text += `• Total Recovered: ${formatPKR(calc.partyRecoveryTotal)}\n`;
    text += `• Total Paid Out: ${formatPKR(calc.partyPaymentTotal)}\n\n`;
  }

  // 5. Store Expenses
  if (reg.expenses.length > 0) {
    text += `*💸 STORE EXPENSES (${reg.expenses.length} Vouchers):*\n`;
    reg.expenses.forEach((e, idx) => {
      text += `${idx + 1}. ${e.title} (${getCategoryLabel(e.category)}): ${formatPKR(e.amount)}${e.voucherNumber ? ` [#${e.voucherNumber}]` : ''}\n`;
    });
    text += `• *Total Expenses:* ${formatPKR(calc.expensesTotal)}\n\n`;
  }

  // 6. Online Payments
  if (reg.onlinePayments.length > 0) {
    text += `*💳 ONLINE PAYMENTS (${reg.onlinePayments.length} Invoices):*\n`;
    reg.onlinePayments.forEach((o, idx) => {
      text += `${idx + 1}. ${getPaymentMethodLabel(o.method)}: ${formatPKR(o.amount)}${o.referenceNumber ? ` (Txn: ${o.referenceNumber})` : ''}\n`;
    });
    text += `• *Total Online:* ${formatPKR(calc.onlinePaymentsTotal)}\n\n`;
  }

  if (reg.closingNotes) {
    text += `📝 *Closing Remarks:* ${reg.closingNotes}\n\n`;
  }

  text += `══════════════════════\n`;
  text += `Verified & Signed by: ${settings.cashierName || 'Store Cashier'}\n`;
  text += `Generated via General Cashier Daily Store Register`;

  return text;
};

export const shareToWhatsAppDirect = (reportText: string, phone: string = '') => {
  const encoded = encodeURIComponent(reportText);
  let url = `https://wa.me/?text=${encoded}`;
  if (phone) {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone) {
      url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    }
  }
  // Try navigator.share first if mobile supports text
  if (navigator.share) {
    navigator.share({
      title: 'Daily Store Cashier Register',
      text: reportText,
    }).catch(() => {
      window.open(url, '_blank');
    });
  } else {
    window.open(url, '_blank');
  }
};
