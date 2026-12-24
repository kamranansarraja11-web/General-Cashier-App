import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DailyRegisterState, StoreSettings, BankAmountEntry } from '../types/cashier';
import { RegisterCalculationResult } from './whatsappGenerator';
import { formatPKR, formatDateDisplay, getCategoryLabel, getPaymentMethodLabel } from './formatters';

export const buildPDFDocument = (
  reg: DailyRegisterState,
  calc: RegisterCalculationResult,
  settings: StoreSettings
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let currentY = 14;

  // Header banner
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(10, 8, pageWidth - 20, 24, 'F');

  // Accent line
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.rect(10, 31, pageWidth - 20, 1.5, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text((settings.storeName || 'CASH & CARRY STORE').toUpperCase(), 15, 17);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  const subtext = `${settings.branchName ? settings.branchName + ' | ' : ''}DAILY CASHIER STORE REGISTER (PKR)${reg.isAiScanned ? ' [AI PICTURE AUDITED]' : ''}`;
  doc.text(subtext, 15, 23);

  // Date and Cashier right-aligned
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(52, 211, 153);
  doc.text(`Date: ${formatDateDisplay(reg.date)}`, pageWidth - 15, 17, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`Cashier: ${settings.cashierName || 'General Cashier'}`, pageWidth - 15, 23, { align: 'right' });

  currentY = 37;

  // KPI Highlight Cards
  const colWidth = (pageWidth - 20 - 9) / 4;
  const kpis = [
    { label: 'GROSS CASH SALE', value: formatPKR(calc.cashSaleAmount), color: [16, 185, 129] },
    { label: 'STORE EXPENSES', value: formatPKR(calc.expensesTotal), color: [244, 63, 94] },
    { label: 'EXPECTED CASH', value: formatPKR(calc.theoreticalCash), color: [14, 165, 233] },
    { 
      label: 'VARIANCE', 
      value: calc.variance === 0 ? 'BALANCED' : (calc.variance > 0 ? `+${formatPKR(calc.variance)}` : formatPKR(calc.variance)),
      color: calc.variance === 0 ? [16, 185, 129] : [245, 158, 11]
    },
  ];

  kpis.forEach((kpi, idx) => {
    const x = 10 + idx * (colWidth + 3);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(x, currentY, colWidth, 16, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, currentY, colWidth, 16, 2, 2, 'S');

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 3, currentY + 5);

    doc.setFontSize(9.5);
    doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.text(kpi.value, x + 3, currentY + 12);
  });

  currentY += 21;

  // Section 1: Currency Breakdown (Left column) and Cash Equation (Right column)
  const halfColWidth = (pageWidth - 20 - 4) / 2;

  // Table 1: Denominations
  const nc = reg.notesCount;
  const denoms = [
    { label: 'Rs. 5,000', count: nc[5000] || 0, total: (nc[5000] || 0) * 5000 },
    { label: 'Rs. 1,000', count: nc[1000] || 0, total: (nc[1000] || 0) * 1000 },
    { label: 'Rs. 500', count: nc[500] || 0, total: (nc[500] || 0) * 500 },
    { label: 'Rs. 100', count: nc[100] || 0, total: (nc[100] || 0) * 100 },
    { label: 'Rs. 50', count: nc[50] || 0, total: (nc[50] || 0) * 50 },
    { label: 'Rs. 20', count: nc[20] || 0, total: (nc[20] || 0) * 20 },
    { label: 'Rs. 10', count: nc[10] || 0, total: (nc[10] || 0) * 10 },
    { label: 'Rs. 1', count: nc[1] || 0, total: (nc[1] || 0) * 1 },
    { label: 'Coins / Others', count: '-', total: nc.coins || 0 },
  ];

  const denomRows = denoms.map(d => [d.label, d.count.toString(), formatPKR(d.total)]);
  denomRows.push(['TOTAL PHYSICAL CASH', `${calc.allNotesPieces} notes/coins`, formatPKR(calc.physicalCash)]);

  autoTable(doc, {
    startY: currentY,
    margin: { left: 10, right: 10 + halfColWidth + 4 },
    head: [['Denomination', 'Qty', 'Amount (PKR)']],
    body: denomRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7.5, halign: 'center' },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
    },
    styles: { fontSize: 7, cellPadding: 1.6 },
    didParseCell: (data) => {
      if (data.row.index === denoms.length) {
        data.cell.styles.fillColor = [220, 252, 231];
        data.cell.styles.textColor = [22, 101, 52];
        data.cell.styles.fontStyle = 'bold';
      }
    }
  });

  // Table 2: Daily Balance Equation (Right side)
  const equationRows = [
    ['Opening Cash Float', formatPKR(calc.openingBalance)],
    ['(+) Today\'s Cash Sale', formatPKR(calc.cashSaleAmount)],
    ['(+) Customer Recoveries', formatPKR(calc.partyRecoveryTotal)],
    ['(-) Store Expenses', formatPKR(calc.expensesTotal)],
    ['(-) Supplier Payments', formatPKR(calc.partyPaymentTotal)],
    ['(-) Bank Deposit / Safe Drop', formatPKR(calc.bankDeposit)],
    ['(=) EXPECTED CASH IN HAND', formatPKR(calc.theoreticalCash)],
    ['Actual Physical Cash Counted', formatPKR(calc.physicalCash)],
    ['VARIANCE (Difference)', calc.variance === 0 ? 'Rs. 0 (Balanced)' : formatPKR(calc.variance)],
  ];

  autoTable(doc, {
    startY: currentY,
    margin: { left: 10 + halfColWidth + 4, right: 10 },
    head: [['Daily Register Equation', 'Amount (PKR)']],
    body: equationRows,
    theme: 'grid',
    headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7.5, halign: 'center' },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
    },
    styles: { fontSize: 7, cellPadding: 1.6 },
    didParseCell: (data) => {
      if (data.row.index === 6) {
        data.cell.styles.fillColor = [224, 242, 254];
        data.cell.styles.fontStyle = 'bold';
      }
      if (data.row.index === 8) {
        if (calc.variance === 0) {
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.textColor = [22, 101, 52];
        } else {
          data.cell.styles.fillColor = [254, 226, 226];
          data.cell.styles.textColor = [185, 28, 28];
        }
        data.cell.styles.fontStyle = 'bold';
      }
    }
  });

  // Calculate next start Y
  // @ts-expect-error - jsPDF autotable stores lastAutoTable
  const nextY = Math.max(doc.lastAutoTable?.finalY || 105, 110) + 6;

  // Section 2: Store Expenses and Party Ledger
  const expRows = reg.expenses.slice(0, 10).map((e, idx) => [
    e.voucherNumber ? `#${e.voucherNumber}` : `${idx + 1}`,
    e.title,
    getCategoryLabel(e.category),
    formatPKR(e.amount)
  ]);

  if (expRows.length === 0) {
    expRows.push(['-', 'No store expenses recorded today', '-', 'Rs. 0']);
  }
  expRows.push(['', 'TOTAL STORE EXPENSES', '', formatPKR(calc.expensesTotal)]);

  autoTable(doc, {
    startY: nextY,
    margin: { left: 10, right: 10 + halfColWidth + 4 },
    head: [['Voucher', 'Expense Description', 'Category', 'Amount']],
    body: expRows,
    theme: 'grid',
    headStyles: { fillColor: [244, 63, 94], textColor: [255, 255, 255], fontSize: 7.5 },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 35 },
      2: { cellWidth: 24, fontSize: 6.5 },
      3: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
    },
    styles: { fontSize: 6.8, cellPadding: 1.4 },
    didParseCell: (data) => {
      if (data.row.index === expRows.length - 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [255, 228, 230];
      }
    }
  });

  // Party and Digital Payments (Right Side)
  const partyRows = reg.partyEntries.slice(0, 5).map(p => [
    p.type === 'recovery_in' ? 'Recv (IN)' : 'Pay (OUT)',
    p.partyName,
    p.billNumber || '-',
    formatPKR(p.amount)
  ]);

  if (partyRows.length === 0) {
    partyRows.push(['-', 'No party ledger entries', '-', 'Rs. 0']);
  }

  autoTable(doc, {
    startY: nextY,
    margin: { left: 10 + halfColWidth + 4, right: 10 },
    head: [['Type', 'Party Name', 'Bill/Ref', 'Amount']],
    body: partyRows,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontSize: 7.5 },
    columnStyles: {
      0: { cellWidth: 18, fontSize: 6.5 },
      1: { cellWidth: 36 },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
    },
    styles: { fontSize: 6.8, cellPadding: 1.4 },
  });

  // Online payments table if any
  // @ts-expect-error - jsPDF autotable
  const partyFinalY = doc.lastAutoTable?.finalY || nextY + 30;
  
  if (reg.onlinePayments.length > 0) {
    const onlineRows = reg.onlinePayments.slice(0, 4).map(o => [
      getPaymentMethodLabel(o.method),
      o.referenceNumber || '-',
      formatPKR(o.amount)
    ]);
    onlineRows.push(['Total Online Collections', '', formatPKR(calc.onlinePaymentsTotal)]);

    autoTable(doc, {
      startY: partyFinalY + 3,
      margin: { left: 10 + halfColWidth + 4, right: 10 },
      head: [['Online / Bank Payment', 'Txn Ref', 'Amount']],
      body: onlineRows,
      theme: 'grid',
      headStyles: { fillColor: [245, 158, 11], textColor: [255, 255, 255], fontSize: 7.5 },
      columnStyles: {
        0: { cellWidth: 40 },
        1: { cellWidth: 22, halign: 'center' },
        2: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
      },
      styles: { fontSize: 6.8, cellPadding: 1.3 },
    });
  }

  // Footer & Signatures
  const pageHeight = doc.internal.pageSize.getHeight();
  const footerY = pageHeight - 25;

  doc.setDrawColor(203, 213, 225);
  doc.line(15, footerY, 70, footerY);
  doc.line(pageWidth - 70, footerY, pageWidth - 15, footerY);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('General Cashier Signature', 42.5, footerY + 4, { align: 'center' });
  doc.text('Store Manager / Owner Signature', pageWidth - 42.5, footerY + 4, { align: 'center' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on ${new Date().toLocaleString()} | Daily Cashier Register PKR`, pageWidth / 2, pageHeight - 8, { align: 'center' });

  return doc;
};

export const downloadPDF = (reg: DailyRegisterState, calc: RegisterCalculationResult, settings: StoreSettings) => {
  const doc = buildPDFDocument(reg, calc, settings);
  const fileName = `Cashier_Register_${reg.date}_${settings.storeName.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
};

export const sharePDFToWhatsApp = async (
  reg: DailyRegisterState,
  calc: RegisterCalculationResult,
  settings: StoreSettings
): Promise<boolean> => {
  const doc = buildPDFDocument(reg, calc, settings);
  const blob = doc.output('blob');
  const fileName = `Store_Register_${reg.date}.pdf`;
  const file = new File([blob], fileName, { type: 'application/pdf' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `Daily Cashier Register - ${formatDateDisplay(reg.date)}`,
        text: `Daily Store Cashier Register for ${settings.storeName} (${formatDateDisplay(reg.date)}). Net Cash: ${formatPKR(calc.physicalCash)}`,
      });
      return true;
    } catch {
      // User cancelled or failed, fallback to download
      downloadPDF(reg, calc, settings);
      return false;
    }
  } else {
    // If browser doesn't support sharing files directly, download PDF and open WhatsApp with summary text
    downloadPDF(reg, calc, settings);
    return false;
  }
};

// =========================================================================
// DENOMINATION SHEET PDF GENERATOR (RS:5000, 1000, 500, 100, 50, 20, 10)
// =========================================================================

export const buildDenominationPDFDocument = (
  reg: DailyRegisterState,
  settings: StoreSettings
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(12, 10, pageWidth - 24, 26, 'F');
  doc.setFillColor(16, 185, 129);
  doc.rect(12, 35, pageWidth - 24, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text((settings.storeName || 'CASH & CARRY STORE').toUpperCase(), 17, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(167, 243, 208);
  doc.text('CURRENCY NOTES DENOMINATION REPORT (PKR)', 17, 26);

  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  if (settings.branchName) {
    doc.text(settings.branchName, 17, 31.5);
  }

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(52, 211, 153);
  doc.text(`Date: ${formatDateDisplay(reg.date)}`, pageWidth - 17, 19, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`Cashier: ${settings.cashierName || 'General Cashier'}`, pageWidth - 17, 26, { align: 'right' });

  const nc = reg.notesCount;
  const denomValues = [5000, 1000, 500, 100, 50, 20, 10] as const;

  let totalNotes = 0;
  let grandTotalAmount = 0;

  const rows = denomValues.map((val, idx) => {
    const qty = nc[val] || 0;
    const subtotal = qty * val;
    totalNotes += qty;
    grandTotalAmount += subtotal;
    return [
      `${idx + 1}`,
      `RS. ${val.toLocaleString('en-PK')}`,
      qty.toLocaleString('en-PK'),
      formatPKR(subtotal),
    ];
  });

  rows.push([
    '',
    'GRAND TOTAL (7 NOTES)',
    `${totalNotes.toLocaleString('en-PK')} Notes`,
    formatPKR(grandTotalAmount),
  ]);

  // Summary Banner Box
  doc.setFillColor(240, 253, 244);
  doc.roundedRect(12, 42, pageWidth - 24, 22, 2.5, 2.5, 'F');
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(12, 42, pageWidth - 24, 22, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(21, 128, 61);
  doc.text('TOTAL DENOMINATION VALUE (RS: 5000 TO RS: 10)', 18, 49);

  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(formatPKR(grandTotalAmount), 18, 58.5);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Pieces: ${totalNotes.toLocaleString('en-PK')} Notes`, pageWidth - 18, 54, { align: 'right' });

  autoTable(doc, {
    startY: 70,
    margin: { left: 12, right: 12 },
    head: [['#', 'Note Denomination', 'Quantity (Notes)', 'Total Amount (PKR)']],
    body: rows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold',
      cellPadding: 3.5,
    },
    columnStyles: {
      0: { cellWidth: 14, halign: 'center' },
      1: { cellWidth: 52, fontStyle: 'bold' },
      2: { cellWidth: 48, halign: 'center', fontStyle: 'bold' },
      3: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
    },
    styles: {
      fontSize: 10.5,
      cellPadding: 4,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didParseCell: (data) => {
      if (data.row.index === denomValues.length) {
        data.cell.styles.fillColor = [209, 250, 229];
        data.cell.styles.textColor = [6, 95, 70];
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 11.5;
      }
    },
  });

  // Signatures & Footer
  const footerY = pageHeight - 32;
  doc.setDrawColor(148, 163, 184);
  doc.line(18, footerY, 78, footerY);
  doc.line(pageWidth - 78, footerY, pageWidth - 18, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Prepared By (Cashier)', 48, footerY + 5, { align: 'center' });
  doc.text('Verified By (Manager)', pageWidth - 48, footerY + 5, { align: 'center' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generated on ${new Date().toLocaleString()} | Currency Denomination Sheet (Rs. 5000 - Rs. 10)`,
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  return doc;
};

export const downloadDenominationPDF = (reg: DailyRegisterState, settings: StoreSettings) => {
  const doc = buildDenominationPDFDocument(reg, settings);
  doc.save(`Denomination_Report_${reg.date}_${settings.storeName.replace(/\s+/g, '_')}.pdf`);
};

export const shareDenominationPDF = async (reg: DailyRegisterState, settings: StoreSettings): Promise<boolean> => {
  const doc = buildDenominationPDFDocument(reg, settings);
  const blob = doc.output('blob');
  const file = new File([blob], `Denomination_Report_${reg.date}.pdf`, { type: 'application/pdf' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `Currency Denomination Report - ${formatDateDisplay(reg.date)}`,
        text: `Currency Denomination Sheet (Rs. 5000 - Rs. 10) for ${settings.storeName}`,
      });
      return true;
    } catch {
      downloadDenominationPDF(reg, settings);
      return false;
    }
  } else {
    downloadDenominationPDF(reg, settings);
    return false;
  }
};

// =========================================================================
// BANKS AMOUNT PDF GENERATOR (Meezan, UBL, HBL, Al Habib, Allied, Faisal, MCB, BOP, Bank Alfalah)
// =========================================================================

export const buildBanksPDFDocument = (
  reg: DailyRegisterState,
  settings: StoreSettings,
  banks: BankAmountEntry[]
): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(12, 10, pageWidth - 24, 26, 'F');
  doc.setFillColor(56, 189, 248); // sky-400
  doc.rect(12, 35, pageWidth - 24, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text((settings.storeName || 'CASH & CARRY STORE').toUpperCase(), 17, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(186, 230, 253);
  doc.text('BANK-WISE AMOUNT & DEPOSIT SUMMARY REPORT (PKR)', 17, 26);

  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  if (settings.branchName) {
    doc.text(settings.branchName, 17, 31.5);
  }

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(56, 189, 248);
  doc.text(`Date: ${formatDateDisplay(reg.date)}`, pageWidth - 17, 19, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text(`Cashier: ${settings.cashierName || 'General Cashier'}`, pageWidth - 17, 26, { align: 'right' });

  const totalBanksAmount = banks.reduce((sum, b) => sum + (b.amount || 0), 0);
  const activeBanksCount = banks.filter((b) => (b.amount || 0) > 0).length;

  // Summary Banner Box
  doc.setFillColor(240, 249, 255);
  doc.roundedRect(12, 42, pageWidth - 24, 22, 2.5, 2.5, 'F');
  doc.setDrawColor(186, 230, 253);
  doc.roundedRect(12, 42, pageWidth - 24, 22, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(3, 105, 161);
  doc.text('TOTAL AMOUNT ACROSS ALL BANKS', 18, 49);

  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(formatPKR(totalBanksAmount), 18, 58.5);

  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Active Banks: ${activeBanksCount} of ${banks.length}`, pageWidth - 18, 54, { align: 'right' });

  const tableRows = banks.map((bank, idx) => {
    const sharePct = totalBanksAmount > 0 ? `${(((bank.amount || 0) / totalBanksAmount) * 100).toFixed(1)}%` : '0.0%';
    return [
      `${idx + 1}`,
      bank.bankName,
      bank.notes?.trim() ? bank.notes.trim() : '-',
      sharePct,
      formatPKR(bank.amount || 0),
    ];
  });

  tableRows.push([
    '',
    'GRAND TOTAL ALL BANKS',
    `${activeBanksCount} Active`,
    totalBanksAmount > 0 ? '100.0%' : '0.0%',
    formatPKR(totalBanksAmount),
  ]);

  autoTable(doc, {
    startY: 70,
    margin: { left: 12, right: 12 },
    head: [['#', 'Bank Name', 'Reference / Notes', 'Share', 'Amount (PKR)']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontSize: 9.5,
      fontStyle: 'bold',
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 12, halign: 'center' },
      1: { cellWidth: 50, fontStyle: 'bold' },
      2: { cellWidth: 50, fontSize: 8.5, textColor: [71, 85, 105] },
      3: { cellWidth: 22, halign: 'center' },
      4: { cellWidth: 'auto', halign: 'right', fontStyle: 'bold' },
    },
    styles: {
      fontSize: 9.5,
      cellPadding: 3.5,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    didParseCell: (data) => {
      if (data.row.index === banks.length) {
        data.cell.styles.fillColor = [224, 242, 254];
        data.cell.styles.textColor = [7, 89, 133];
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 10.5;
      }
    },
  });

  // Signatures & Footer
  const footerY = pageHeight - 32;
  doc.setDrawColor(148, 163, 184);
  doc.line(18, footerY, 78, footerY);
  doc.line(pageWidth - 78, footerY, pageWidth - 18, footerY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Cashier Signature', 48, footerY + 5, { align: 'center' });
  doc.text('Owner / Accounts Signature', pageWidth - 48, footerY + 5, { align: 'center' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generated on ${new Date().toLocaleString()} | Bank-Wise Balances Report`,
    pageWidth / 2,
    pageHeight - 10,
    { align: 'center' }
  );

  return doc;
};

export const downloadBanksPDF = (
  reg: DailyRegisterState,
  settings: StoreSettings,
  banks: BankAmountEntry[]
) => {
  const doc = buildBanksPDFDocument(reg, settings, banks);
  doc.save(`Bank_Amounts_Report_${reg.date}_${settings.storeName.replace(/\s+/g, '_')}.pdf`);
};

export const shareBanksPDF = async (
  reg: DailyRegisterState,
  settings: StoreSettings,
  banks: BankAmountEntry[]
): Promise<boolean> => {
  const doc = buildBanksPDFDocument(reg, settings, banks);
  const blob = doc.output('blob');
  const file = new File([blob], `Bank_Amounts_Report_${reg.date}.pdf`, { type: 'application/pdf' });
  const totalBanksAmount = banks.reduce((sum, b) => sum + (b.amount || 0), 0);

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: `Bank-Wise Amounts Report - ${formatDateDisplay(reg.date)}`,
        text: `Bank Balances & Deposits Report for ${settings.storeName} (${formatPKR(totalBanksAmount)})`,
      });
      return true;
    } catch {
      downloadBanksPDF(reg, settings, banks);
      return false;
    }
  } else {
    downloadBanksPDF(reg, settings, banks);
    return false;
  }
};

