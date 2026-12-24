import * as XLSX from 'xlsx';
import { DailyRegisterState, ExpenseCategory, OnlinePaymentMethod, PartyTransactionType } from '../types/cashier';

export interface ExcelSyncResult {
  data: Partial<DailyRegisterState>;
  summary: string[];
  rawRowCount: number;
  hash: string;
}

// Generate an MD5/hash-like representation to detect whether content changed
export const computeDataHash = (data: any): string => {
  try {
    const str = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return hash.toString(36);
  } catch {
    return Date.now().toString(36);
  }
};

// Map Google Sheets regular sharing URL to CSV export URL
export const normalizeSpreadsheetUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Google Sheets: https://docs.google.com/spreadsheets/d/{id}/edit?...
  const gsheetMatch = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (gsheetMatch && gsheetMatch[1]) {
    const sheetId = gsheetMatch[1];
    // Check if a specific gid is mentioned
    const gidMatch = trimmed.match(/[#&?]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '&gid=0';
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
  }

  // Google Sheets pubhtml -> pub?output=csv
  if (trimmed.includes('docs.google.com/spreadsheets') && trimmed.includes('/pubhtml')) {
    return trimmed.replace('/pubhtml', '/pub?output=csv');
  }

  return trimmed;
};

// Clean numeric strings (e.g., "Rs. 45,000" -> 45000)
const cleanNumber = (val: any): number => {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : Math.round(parsed);
};

// Clean string
const cleanStr = (val: any): string => {
  if (val === null || val === undefined) return '';
  return String(val).trim();
};

const mapExpenseCategory = (catStr: string): ExpenseCategory => {
  const s = catStr.toLowerCase();
  if (s.includes('diesel') || s.includes('fuel') || s.includes('electric') || s.includes('utility') || s.includes('gen')) {
    return 'utility_diesel';
  }
  if (s.includes('tea') || s.includes('chai') || s.includes('lunch') || s.includes('refresh') || s.includes('food')) {
    return 'tea_refreshment';
  }
  if (s.includes('wage') || s.includes('salary') || s.includes('staff') || s.includes('labour') || s.includes('labor')) {
    return 'staff_wages';
  }
  if (s.includes('bag') || s.includes('pack') || s.includes('shopper') || s.includes('dabba')) {
    return 'packaging_bags';
  }
  if (s.includes('cart') || s.includes('transport') || s.includes('loader') || s.includes('rickshaw') || s.includes('fare')) {
    return 'cartage_transport';
  }
  if (s.includes('maint') || s.includes('repair') || s.includes('hardware') || s.includes('light')) {
    return 'store_maintenance';
  }
  return 'miscellaneous';
};

const mapPaymentMethod = (mStr: string): OnlinePaymentMethod => {
  const s = mStr.toLowerCase();
  if (s.includes('meezan')) return 'meezan_bank';
  if (s.includes('hbl')) return 'hbl';
  if (s.includes('alfalah')) return 'bank_alfalah';
  if (s.includes('easypaisa')) return 'easypaisa';
  if (s.includes('jazz')) return 'jazzcash';
  if (s.includes('raast')) return 'raast';
  if (s.includes('pos') || s.includes('card') || s.includes('machine')) return 'pos_card';
  return 'other_bank';
};

/**
 * Parse an Excel workbook (ArrayBuffer) or CSV string into DailyRegisterState updates
 */
export const parseExcelWorkbook = (data: ArrayBuffer | string): ExcelSyncResult => {
  let workbook: XLSX.WorkBook;
  if (typeof data === 'string') {
    workbook = XLSX.read(data, { type: 'string' });
  } else {
    workbook = XLSX.read(data, { type: 'array' });
  }

  const result: Partial<DailyRegisterState> = {};
  const summaries: string[] = [];
  let totalRows = 0;

  // Process all sheets in the workbook
  workbook.SheetNames.forEach((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    if (!worksheet) return;

    // Convert sheet to JSON array of objects
    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });
    totalRows += rows.length;

    const lowerSheet = sheetName.toLowerCase();

    // 1. Check if sheet is explicitly for Notes Count
    if (lowerSheet.includes('note') || lowerSheet.includes('cash_count') || lowerSheet.includes('denomination')) {
      const notes: Record<string, number> = {};
      rows.forEach((row) => {
        // e.g. { Denomination: 5000, Count: 20 }
        const denomKey = Object.keys(row).find((k) =>
          k.toLowerCase().includes('denom') || k.toLowerCase().includes('note') || k.toLowerCase().includes('val')
        );
        const countKey = Object.keys(row).find((k) =>
          k.toLowerCase().includes('count') || k.toLowerCase().includes('qty') || k.toLowerCase().includes('pieces')
        );

        if (denomKey && countKey) {
          const denomVal = cleanNumber(row[denomKey]);
          const countVal = cleanNumber(row[countKey]);
          if ([5000, 1000, 500, 100, 50, 20, 10, 1].includes(denomVal)) {
            notes[denomVal] = countVal;
          } else if (String(row[denomKey]).toLowerCase().includes('coin')) {
            notes['coins'] = cleanNumber(row[countKey]);
          }
        }
      });
      if (Object.keys(notes).length > 0) {
        result.notesCount = {
          5000: notes[5000] || 0,
          1000: notes[1000] || 0,
          500: notes[500] || 0,
          100: notes[100] || 0,
          50: notes[50] || 0,
          20: notes[20] || 0,
          10: notes[10] || 0,
          1: notes[1] || 0,
          coins: notes.coins || 0,
        };
        summaries.push(`Denominations counted from sheet "${sheetName}"`);
      }
      return;
    }

    // 2. Check if sheet is explicitly for Party Ledger
    if (lowerSheet.includes('party') || lowerSheet.includes('ledger') || lowerSheet.includes('khata')) {
      const partyList: DailyRegisterState['partyEntries'] = [];
      rows.forEach((row, idx) => {
        const name = cleanStr(row.Party_Name || row.Name || row.Party || row.Customer || row.Supplier);
        const amount = cleanNumber(row.Amount || row.Party_Amount || row.Total);
        if (!name && amount <= 0) return;

        const rawType = cleanStr(row.Type || row.Party_Type || row.Direction).toLowerCase();
        const isRecovery =
          rawType.includes('in') ||
          rawType.includes('rec') ||
          rawType.includes('cr') ||
          rawType.includes('customer') ||
          !rawType.includes('out');

        const bill = cleanStr(row.Bill_Number || row.Bill_No || row.Bill || row.Invoice || row.Voucher);
        const notes = cleanStr(row.Notes || row.Remarks || row.Description);

        partyList.push({
          id: `excel_p_${Date.now()}_${idx}`,
          partyName: name || 'Party Entry',
          type: (isRecovery ? 'recovery_in' : 'payment_out') as PartyTransactionType,
          amount,
          billNumber: bill || undefined,
          notes: notes || undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      });
      if (partyList.length > 0) {
        result.partyEntries = partyList;
        summaries.push(`${partyList.length} Party Ledger entries imported`);
      }
      return;
    }

    // 3. Check if sheet is explicitly for Expenses
    if (lowerSheet.includes('expense') || lowerSheet.includes('kharcha')) {
      const expList: DailyRegisterState['expenses'] = [];
      rows.forEach((row, idx) => {
        const title = cleanStr(row.Title || row.Expense_Title || row.Expense || row.Description || row.Name);
        const amount = cleanNumber(row.Amount || row.Expense_Amount || row.Total);
        if (!title && amount <= 0) return;

        const cat = mapExpenseCategory(cleanStr(row.Category || row.Expense_Category || 'misc'));
        const paidTo = cleanStr(row.Paid_To || row.Vendor || row.Person);
        const voucher = cleanStr(row.Voucher_Number || row.Voucher_No || row.Voucher || row.Bill);

        expList.push({
          id: `excel_e_${Date.now()}_${idx}`,
          voucherNumber: voucher || undefined,
          title: title || 'Store Expense',
          category: cat,
          amount,
          paidTo: paidTo || undefined,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      });
      if (expList.length > 0) {
        result.expenses = expList;
        summaries.push(`${expList.length} Expense vouchers imported`);
      }
      return;
    }

    // 4. Check if sheet is explicitly for Online Payments
    if (lowerSheet.includes('online') || lowerSheet.includes('bank') || lowerSheet.includes('digital')) {
      const onlineList: DailyRegisterState['onlinePayments'] = [];
      rows.forEach((row, idx) => {
        const cust = cleanStr(row.Customer_Name || row.Customer || row.Name);
        const amount = cleanNumber(row.Amount || row.Online_Amount || row.Total);
        if (!cust && amount <= 0) return;

        const method = mapPaymentMethod(cleanStr(row.Method || row.Bank || row.Channel));
        const ref = cleanStr(row.Reference_Number || row.Reference || row.Ref_No || row.Transaction_Id);

        onlineList.push({
          id: `excel_op_${Date.now()}_${idx}`,
          customerName: cust || undefined,
          method,
          amount,
          referenceNumber: ref || `REF-${idx + 1}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      });
      if (onlineList.length > 0) {
        result.onlinePayments = onlineList;
        summaries.push(`${onlineList.length} Online Payments imported`);
      }
      return;
    }

    // 5. Default/Summary Flat Sheet: Check both key-value pairs and tabular rows
    // Check if the sheet contains key-value pairs (e.g. Column A = Item/Metric, Column B = Value)
    rows.forEach((row) => {
      // Check column pairs
      const keys = Object.keys(row);
      if (keys.length >= 2) {
        const kVal = cleanStr(row[keys[0]]).toLowerCase();
        const vVal = row[keys[1]];

        if (kVal.includes('opening') || kVal.includes('float') || kVal.includes('previous')) {
          result.previousCashBalance = cleanNumber(vVal);
          summaries.push(`Opening Float set to ${result.previousCashBalance}`);
        } else if (kVal.includes('sales') || kVal.includes('sale') || kVal.includes('manual_sale')) {
          result.manualCashSaleOverride = cleanNumber(vVal);
          summaries.push(`Cash Sales set to ${result.manualCashSaleOverride}`);
        } else if (kVal.includes('bank_deposit') || kVal.includes('deposit')) {
          result.bankDeposit = cleanNumber(vVal);
          summaries.push(`Bank Deposit set to ${result.bankDeposit}`);
        } else if (kVal.includes('date')) {
          const rawDate = cleanStr(vVal);
          if (rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
            result.date = rawDate;
          }
        }
      }

      // Check named columns in standard flat rows
      if (row.Date && /^\d{4}-\d{2}-\d{2}$/.test(cleanStr(row.Date))) {
        result.date = cleanStr(row.Date);
      }
      if (row.Sales || row.Sales_Cash || row.Cash_Sale || row.Gross_Sales) {
        const val = cleanNumber(row.Sales || row.Sales_Cash || row.Cash_Sale || row.Gross_Sales);
        if (val > 0) {
          result.manualCashSaleOverride = val;
          summaries.push(`Cash Sales set to PKR ${val.toLocaleString()}`);
        }
      }
      if (row.Opening || row.Opening_Float || row.Opening_Balance || row.Float) {
        const val = cleanNumber(row.Opening || row.Opening_Float || row.Opening_Balance || row.Float);
        if (val >= 0) {
          result.previousCashBalance = val;
          summaries.push(`Opening Float set to PKR ${val.toLocaleString()}`);
        }
      }
      if (row.Bank_Deposit || row.Deposit) {
        const val = cleanNumber(row.Bank_Deposit || row.Deposit);
        if (val > 0) {
          result.bankDeposit = val;
          summaries.push(`Bank Deposit set to PKR ${val.toLocaleString()}`);
        }
      }

      // Check if Denomination column headers exist:
      if (row['5000'] !== undefined || row['1000'] !== undefined || row['500'] !== undefined) {
        result.notesCount = {
          5000: cleanNumber(row['5000'] || 0),
          1000: cleanNumber(row['1000'] || 0),
          500: cleanNumber(row['500'] || 0),
          100: cleanNumber(row['100'] || 0),
          50: cleanNumber(row['50'] || 0),
          20: cleanNumber(row['20'] || 0),
          10: cleanNumber(row['10'] || 0),
          1: cleanNumber(row['1'] || 0),
          coins: cleanNumber(row['coins'] || row['Coins'] || 0),
        };
        summaries.push('Denominations updated from table');
      }

      // Check if row is a mixed transaction row
      const section = cleanStr(row.Section || row.Category || row.Entry_Type).toLowerCase();
      const title = cleanStr(row.Title || row.Name || row.Description || row.Party);
      const amount = cleanNumber(row.Amount || row.Total);

      if (title && amount > 0) {
        if (section.includes('exp') || section.includes('kharcha')) {
          if (!result.expenses) result.expenses = [];
          result.expenses.push({
            id: `row_exp_${Date.now()}_${result.expenses.length}`,
            voucherNumber: cleanStr(row.Voucher || row.Ref) || undefined,
            title,
            category: mapExpenseCategory(section || 'misc'),
            amount,
            paidTo: cleanStr(row.Paid_To || row.Vendor) || undefined,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        } else if (section.includes('rec') || section.includes('party') || section.includes('ledger') || section.includes('pay')) {
          if (!result.partyEntries) result.partyEntries = [];
          const isRec = section.includes('rec') || section.includes('in') || !section.includes('pay');
          result.partyEntries.push({
            id: `row_party_${Date.now()}_${result.partyEntries.length}`,
            partyName: title,
            type: isRec ? 'recovery_in' : 'payment_out',
            amount,
            billNumber: cleanStr(row.Bill || row.Invoice) || undefined,
            notes: cleanStr(row.Notes) || undefined,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        } else if (section.includes('online') || section.includes('bank') || section.includes('digital')) {
          if (!result.onlinePayments) result.onlinePayments = [];
          result.onlinePayments.push({
            id: `row_online_${Date.now()}_${result.onlinePayments.length}`,
            customerName: title,
            method: mapPaymentMethod(section),
            amount,
            referenceNumber: cleanStr(row.Ref || row.Reference) || `REF-${result.onlinePayments.length + 1}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          });
        }
      }
    });
  });

  const hash = computeDataHash({
    previousCashBalance: result.previousCashBalance,
    manualCashSaleOverride: result.manualCashSaleOverride,
    bankDeposit: result.bankDeposit,
    notesCount: result.notesCount,
    partyCount: result.partyEntries?.length,
    expenseCount: result.expenses?.length,
    onlineCount: result.onlinePayments?.length,
    partySum: result.partyEntries?.reduce((s, p) => s + p.amount, 0),
    expenseSum: result.expenses?.reduce((s, e) => s + e.amount, 0),
    onlineSum: result.onlinePayments?.reduce((s, o) => s + o.amount, 0),
  });

  return {
    data: result,
    summary: summaries,
    rawRowCount: totalRows,
    hash,
  };
};

/**
 * Fetch a published Google Sheet or web CSV URL and parse it
 */
export const fetchAndParseSpreadsheet = async (url: string): Promise<ExcelSyncResult> => {
  const finalUrl = normalizeSpreadsheetUrl(url);
  if (!finalUrl) {
    throw new Error('Please enter a valid Google Sheets or Excel spreadsheet URL.');
  }

  // Use no-cache to always receive freshly edited sheet content
  const response = await fetch(finalUrl, {
    method: 'GET',
    headers: {
      'Accept': 'text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, */*',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch spreadsheet (${response.status} ${response.statusText}). Make sure the Google Sheet or Excel link is shared as "Anyone with link can view" or Published to Web.`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('json')) {
    const json = await response.json();
    return {
      data: json,
      summary: ['Loaded JSON response'],
      rawRowCount: 1,
      hash: computeDataHash(json),
    };
  }

  // If binary xlsx
  if (contentType.includes('spreadsheet') || finalUrl.endsWith('.xlsx') || finalUrl.endsWith('.xls')) {
    const arrayBuffer = await response.arrayBuffer();
    return parseExcelWorkbook(arrayBuffer);
  }

  // Default CSV/text response
  const text = await response.text();
  if (text.includes('<!DOCTYPE html>') && text.includes('accounts.google.com')) {
    throw new Error('Google Sheet is private. In Google Sheets, click "File > Share > Publish to web", select "Comma-separated values (.csv)", and copy that link.');
  }

  return parseExcelWorkbook(text);
};

/**
 * Download a starter Excel template workbook (.xlsx) preconfigured for cashier store sync
 */
export const downloadExcelTemplate = (dateStr: string = new Date().toISOString().split('T')[0]): void => {
  const wb = XLSX.utils.book_new();

  // 1. Daily Summary Sheet
  const summaryData = [
    { Item: 'Date (YYYY-MM-DD)', Value: dateStr, Description: 'Current register date' },
    { Item: 'Opening_Float', Value: 15000, Description: 'Previous cash float from morning' },
    { Item: 'Cash_Sales', Value: 450000, Description: 'POS gross cash sales for today' },
    { Item: 'Bank_Deposit', Value: 120000, Description: 'Cash transferred to bank today' },
    { Item: 'Closing_Notes', Value: 'Verified by Head Cashier', Description: 'Audit note' },
  ];
  const summaryWs = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Daily_Summary');

  // 2. Denominations Sheet
  const notesData = [
    { Denomination: 5000, Label: 'Rs. 5,000 Note', Count: 40 },
    { Denomination: 1000, Label: 'Rs. 1,000 Note', Count: 160 },
    { Denomination: 500, Label: 'Rs. 500 Note', Count: 80 },
    { Denomination: 100, Label: 'Rs. 100 Note', Count: 90 },
    { Denomination: 50, Label: 'Rs. 50 Note', Count: 60 },
    { Denomination: 20, Label: 'Rs. 20 Note', Count: 40 },
    { Denomination: 10, Label: 'Rs. 10 Note', Count: 50 },
    { Denomination: 1, Label: 'Rs. 1 Note', Count: 100 },
    { Denomination: 'Coins', Label: 'Loose Coins', Count: 200 },
  ];
  const notesWs = XLSX.utils.json_to_sheet(notesData);
  XLSX.utils.book_append_sheet(wb, notesWs, 'Notes_Count');

  // 3. Store Expenses Sheet
  const expenseData = [
    { Title: 'Generator Diesel 10L', Category: 'utility_diesel', Amount: 2900, Paid_To: 'Total Parco', Voucher_No: 'EXP-101' },
    { Title: 'Staff Lunch & Tea', Category: 'tea_refreshment', Amount: 1450, Paid_To: 'Madina Hotel', Voucher_No: 'EXP-102' },
    { Title: 'Packaging Bags 2 Bundles', Category: 'packaging_bags', Amount: 3200, Paid_To: 'Lahore Plastic', Voucher_No: 'EXP-103' },
  ];
  const expWs = XLSX.utils.json_to_sheet(expenseData);
  XLSX.utils.book_append_sheet(wb, expWs, 'Store_Expenses');

  // 4. Party Ledger Sheet
  const partyData = [
    { Party_Name: 'Unilever Dist.', Type: 'payment_out', Amount: 35000, Bill_Number: 'UL-902', Notes: 'Stock settlement' },
    { Party_Name: 'Haji Bashir Mart', Type: 'recovery_in', Amount: 25000, Bill_Number: 'HB-330', Notes: 'Credit recovery' },
  ];
  const partyWs = XLSX.utils.json_to_sheet(partyData);
  XLSX.utils.book_append_sheet(wb, partyWs, 'Party_Ledger');

  // 5. Online Payments Sheet
  const onlineData = [
    { Customer_Name: 'Dr. Tariq', Method: 'meezan_bank', Amount: 15000, Reference_Number: 'MZ-88210' },
    { Customer_Name: 'Al-Madina POS Card', Method: 'pos_card', Amount: 24000, Reference_Number: 'POS-993' },
  ];
  const onlineWs = XLSX.utils.json_to_sheet(onlineData);
  XLSX.utils.book_append_sheet(wb, onlineWs, 'Online_Payments');

  XLSX.writeFile(wb, `Cashier_Register_Sync_Template_${dateStr}.xlsx`);
};
