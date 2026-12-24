import { DailyRegisterState, StoreSettings } from '../types/cashier';
import { RegisterCalculationResult } from './whatsappGenerator';
import { getCategoryLabel, getPaymentMethodLabel } from './formatters';

export const exportRegisterToCSV = (
  reg: DailyRegisterState,
  calc: RegisterCalculationResult,
  settings: StoreSettings
) => {
  const lines: string[] = [];

  // Header
  lines.push(`"DAILY CASHIER STORE REGISTER"`);
  lines.push(`"Store Name","${settings.storeName}"`);
  lines.push(`"Branch","${settings.branchName}"`);
  lines.push(`"Date","${reg.date}"`);
  lines.push(`"Cashier","${settings.cashierName}"`);
  lines.push(``);

  // Executive Summary
  lines.push(`"--- EXECUTIVE SUMMARY (PKR) ---"`);
  lines.push(`"Gross Cash Sales",${calc.cashSaleAmount}`);
  lines.push(`"Online / Digital Collections",${calc.onlinePaymentsTotal}`);
  lines.push(`"Total Store Turnover",${calc.totalTurnover}`);
  lines.push(`"Store Expenses",${calc.expensesTotal}`);
  lines.push(`"Party Recoveries (In)",${calc.partyRecoveryTotal}`);
  lines.push(`"Party Payments (Out)",${calc.partyPaymentTotal}`);
  lines.push(`"Opening Balance",${calc.openingBalance}`);
  lines.push(`"Bank Deposits / Safe Drops",${calc.bankDeposit}`);
  lines.push(`"Expected Theoretical Cash",${calc.theoreticalCash}`);
  lines.push(`"Physical Cash Counted",${calc.physicalCash}`);
  lines.push(`"Variance (Shortage/Excess)",${calc.variance}`);
  lines.push(``);

  // Denominations
  lines.push(`"--- PHYSICAL CURRENCY BREAKDOWN ---"`);
  lines.push(`"Denomination","Quantity (Pieces)","Amount (PKR)"`);
  lines.push(`"Rs. 5,000",${reg.notesCount[5000] || 0},${(reg.notesCount[5000] || 0) * 5000}`);
  lines.push(`"Rs. 1,000",${reg.notesCount[1000] || 0},${(reg.notesCount[1000] || 0) * 1000}`);
  lines.push(`"Rs. 500",${reg.notesCount[500] || 0},${(reg.notesCount[500] || 0) * 500}`);
  lines.push(`"Rs. 100",${reg.notesCount[100] || 0},${(reg.notesCount[100] || 0) * 100}`);
  lines.push(`"Rs. 50",${reg.notesCount[50] || 0},${(reg.notesCount[50] || 0) * 50}`);
  lines.push(`"Rs. 20",${reg.notesCount[20] || 0},${(reg.notesCount[20] || 0) * 20}`);
  lines.push(`"Rs. 10",${reg.notesCount[10] || 0},${(reg.notesCount[10] || 0) * 10}`);
  lines.push(`"Rs. 1",${reg.notesCount[1] || 0},${(reg.notesCount[1] || 0) * 1}`);
  lines.push(`"Coins / Others","-",${reg.notesCount.coins || 0}`);
  lines.push(`"TOTAL PHYSICAL CASH",${calc.allNotesPieces},${calc.physicalCash}`);
  lines.push(``);

  // Store Expenses
  lines.push(`"--- STORE EXPENSES ---"`);
  lines.push(`"Voucher #","Expense Title","Category","Paid To","Amount (PKR)","Time"`);
  reg.expenses.forEach(e => {
    lines.push(`"${e.voucherNumber || ''}","${e.title}","${getCategoryLabel(e.category)}","${e.paidTo || ''}",${e.amount},"${e.timestamp}"`);
  });
  lines.push(`"TOTAL EXPENSES","","","",${calc.expensesTotal},""`);
  lines.push(``);

  // Party Ledger
  lines.push(`"--- PARTY LEDGER ENTRIES ---"`);
  lines.push(`"Type","Party Name","Bill/Ref #","Notes","Amount (PKR)","Time"`);
  reg.partyEntries.forEach(p => {
    lines.push(`"${p.type === 'recovery_in' ? 'Recovery IN' : 'Payment OUT'}","${p.partyName}","${p.billNumber || ''}","${p.notes || ''}",${p.amount},"${p.timestamp}"`);
  });
  lines.push(``);

  // Online Payments
  lines.push(`"--- ONLINE / DIGITAL PAYMENTS ---"`);
  lines.push(`"Method","Customer/Party","Reference/Txn #","Amount (PKR)","Time"`);
  reg.onlinePayments.forEach(o => {
    lines.push(`"${getPaymentMethodLabel(o.method)}","${o.customerName || ''}","${o.referenceNumber}",${o.amount},"${o.timestamp}"`);
  });
  lines.push(`"TOTAL ONLINE PAYMENTS","","",${calc.onlinePaymentsTotal},""`);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + lines.join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Cashier_Register_${reg.date}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportAllHistoryToCSV = (
  records: DailyRegisterState[],
  settings: StoreSettings
) => {
  const lines: string[] = [];

  lines.push(`"DAILY CLOSING RECORDS ARCHIVE - ${settings.storeName}"`);
  lines.push(`"Branch","${settings.branchName}"`);
  lines.push(`"Exported Date","${new Date().toLocaleDateString()}"`);
  lines.push(`"Total Records",${records.length}`);
  lines.push(``);

  lines.push([
    `"Date"`,
    `"Audit Source"`,
    `"Gross Cash Sale (PKR)"`,
    `"Physical Cash (PKR)"`,
    `"Rs 5,000"`,
    `"Rs 1,000"`,
    `"Rs 500"`,
    `"Rs 100"`,
    `"Rs 50"`,
    `"Rs 20"`,
    `"Rs 10"`,
    `"Rs 1"`,
    `"Coins (PKR)"`,
    `"Opening Float (PKR)"`,
    `"Total Expenses (PKR)"`,
    `"Party Recoveries (PKR)"`,
    `"Party Payments (PKR)"`,
    `"Bank Deposit (PKR)"`,
    `"Expected Cash (PKR)"`,
    `"Variance (PKR)"`,
    `"Balance Status"`,
    `"Closing Notes"`
  ].join(','));

  records.forEach((rec) => {
    const nc = rec.notesCount;
    const physicalCash =
      (nc[5000] || 0) * 5000 +
      (nc[1000] || 0) * 1000 +
      (nc[500] || 0) * 500 +
      (nc[100] || 0) * 100 +
      (nc[50] || 0) * 50 +
      (nc[20] || 0) * 20 +
      (nc[10] || 0) * 10 +
      (nc[1] || 0) * 1 +
      (nc.coins || 0);

    const cashSale = rec.manualCashSaleOverride !== undefined ? rec.manualCashSaleOverride : physicalCash;
    const expensesTotal = rec.expenses.reduce((s, e) => s + (e.amount || 0), 0);
    const partyRec = rec.partyEntries.filter(p => p.type === 'recovery_in').reduce((s, p) => s + p.amount, 0);
    const partyPay = rec.partyEntries.filter(p => p.type === 'payment_out').reduce((s, p) => s + p.amount, 0);
    const theoreticalCash = rec.previousCashBalance + cashSale + partyRec - expensesTotal - partyPay - rec.bankDeposit;
    const variance = physicalCash - theoreticalCash;
    const status = variance === 0 ? 'Balanced' : (variance > 0 ? `Excess (+${variance})` : `Short (${variance})`);
    const source = rec.isAiScanned ? 'AI Picture Scan' : 'Manual Entry';

    lines.push([
      `"${rec.date}"`,
      `"${source}"`,
      cashSale,
      physicalCash,
      nc[5000] || 0,
      nc[1000] || 0,
      nc[500] || 0,
      nc[100] || 0,
      nc[50] || 0,
      nc[20] || 0,
      nc[10] || 0,
      nc[1] || 0,
      nc.coins || 0,
      rec.previousCashBalance || 0,
      expensesTotal,
      partyRec,
      partyPay,
      rec.bankDeposit || 0,
      theoreticalCash,
      variance,
      `"${status}"`,
      `"${(rec.closingNotes || '').replace(/"/g, '""')}"`
    ].join(','));
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + lines.join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Daily_Closing_Archive_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

