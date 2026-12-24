import { ClosingCalculationSnapshot, DailyRegisterState } from '../types/cashier';
import { RegisterCalculationResult, RoznamchaCalculationSummary } from './whatsappGenerator';

export const calculateRoznamchaSummary = (
  reg: DailyRegisterState,
  allNotesTotal?: number,
  partyPaymentTotal?: number
): RoznamchaCalculationSummary => {
  const nc = reg.notesCount;
  const computedNotesTotal =
    allNotesTotal !== undefined
      ? allNotesTotal
      : (nc[5000] || 0) * 5000 +
        (nc[1000] || 0) * 1000 +
        (nc[500] || 0) * 500 +
        (nc[100] || 0) * 100 +
        (nc[50] || 0) * 50 +
        (nc[20] || 0) * 20 +
        (nc[10] || 0) * 10 +
        (nc[1] || 0) * 1 +
        (nc.coins || 0);

  const computedPartyOut =
    partyPaymentTotal !== undefined
      ? partyPaymentTotal
      : reg.partyEntries
          .filter((p) => p.type === 'payment_out')
          .reduce((sum, p) => sum + (p.amount || 0), 0);

  const roz = reg.roznamcha;

  // 1: Last closing ledger amount (سابقہ میزان)
  const point1LastLedger = roz ? roz.lastClosingLedger || 0 : reg.previousCashBalance || 0;

  // 2: Amount written in green pen (cash room sale taken everyday)
  const point2GreenPenSale = roz
    ? roz.greenPenSale || 0
    : reg.manualCashSaleOverride !== undefined
    ? reg.manualCashSaleOverride
    : 0;

  // 3: Last ledger amount + amount written by green pen (1 + 2)
  const point3TotalAvailable = point1LastLedger + point2GreenPenSale;

  // 4 & 8: Total of amount given to vendors / payments made in that day
  const itemizedVendorSum = (roz?.vendorPayments || []).reduce(
    (sum, v) => sum + (v.amount || 0),
    0
  );
  const point4VendorPayments =
    roz?.manualVendorPaymentsTotal !== undefined
      ? roz.manualVendorPaymentsTotal
      : roz && roz.vendorPayments.length > 0
      ? itemizedVendorSum
      : computedPartyOut;
  const point8VendorTotal = point4VendorPayments;

  // 5: 3rd point amount - 4th point amount
  const point5AfterPayments = point3TotalAvailable - point4VendorPayments;

  // 6: Total of khatay / credit info
  const itemizedKhataSum = (roz?.khatayItems || []).reduce(
    (sum, k) => sum + (k.amount || 0),
    0
  );
  const point6KhatayTotal =
    roz?.manualKhatayTotal !== undefined ? roz.manualKhatayTotal : itemizedKhataSum;

  // 7: Total of denomination of notes left after closing
  const point7DenominationTotal =
    roz?.manualDenominationTotal !== undefined
      ? roz.manualDenominationTotal
      : computedNotesTotal;

  // Final Difference Amount:
  // Point 5 - Point 6 = Remaining after Khatay
  // Difference Amount = (Point 5 - Point 6) - Point 7
  const afterKhatayRemaining = point5AfterPayments - point6KhatayTotal;
  const differenceAmount = afterKhatayRemaining - point7DenominationTotal;

  return {
    point1LastLedger,
    point2GreenPenSale,
    point3TotalAvailable,
    point4VendorPayments,
    point5AfterPayments,
    point6KhatayTotal,
    point7DenominationTotal,
    point8VendorTotal,
    afterKhatayRemaining,
    differenceAmount,
  };
};

export const calculateRegisterSummary = (reg: DailyRegisterState): RegisterCalculationResult => {
  const nc = reg.notesCount;

  const majorTotal =
    (nc[5000] || 0) * 5000 +
    (nc[1000] || 0) * 1000 +
    (nc[500] || 0) * 500 +
    (nc[1] || 0) * 1;
  const majorPieces = (nc[5000] || 0) + (nc[1000] || 0) + (nc[500] || 0) + (nc[1] || 0);

  const allNotesTotal =
    (nc[5000] || 0) * 5000 +
    (nc[1000] || 0) * 1000 +
    (nc[500] || 0) * 500 +
    (nc[100] || 0) * 100 +
    (nc[50] || 0) * 50 +
    (nc[20] || 0) * 20 +
    (nc[10] || 0) * 10 +
    (nc[1] || 0) * 1 +
    (nc.coins || 0);

  const allNotesPieces =
    (nc[5000] || 0) +
    (nc[1000] || 0) +
    (nc[500] || 0) +
    (nc[100] || 0) +
    (nc[50] || 0) +
    (nc[20] || 0) +
    (nc[10] || 0) +
    (nc[1] || 0);

  const physicalCash = allNotesTotal;
  const cashSaleAmount =
    reg.manualCashSaleOverride !== undefined ? reg.manualCashSaleOverride : allNotesTotal;

  let partyRecoveryTotal = 0;
  let partyPaymentTotal = 0;
  reg.partyEntries.forEach((p) => {
    if (p.type === 'recovery_in') partyRecoveryTotal += p.amount;
    else partyPaymentTotal += p.amount;
  });
  const netPartyFlow = partyRecoveryTotal - partyPaymentTotal;

  const expensesTotal = reg.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const onlinePaymentsTotal = reg.onlinePayments.reduce((sum, o) => sum + (o.amount || 0), 0);

  const openingBalance = reg.previousCashBalance || 0;
  const bankDeposit = reg.bankDeposit || 0;

  const theoreticalCash =
    openingBalance +
    cashSaleAmount +
    partyRecoveryTotal -
    expensesTotal -
    partyPaymentTotal -
    bankDeposit;

  const variance = physicalCash - theoreticalCash;
  const isBalanced = variance === 0;
  const totalTurnover = cashSaleAmount + onlinePaymentsTotal;

  const roznamcha = calculateRoznamchaSummary(reg, allNotesTotal, partyPaymentTotal);

  return {
    majorTotal,
    majorPieces,
    allNotesTotal,
    allNotesPieces,
    cashSaleAmount,
    partyRecoveryTotal,
    partyPaymentTotal,
    netPartyFlow,
    expensesTotal,
    onlinePaymentsTotal,
    bankDeposit,
    openingBalance,
    theoreticalCash,
    physicalCash,
    variance,
    isBalanced,
    totalTurnover,
    roznamcha,
  };
};

export const buildClosingCalculationSnapshot = (
  reg: DailyRegisterState
): ClosingCalculationSnapshot => {
  const calc = calculateRegisterSummary(reg);
  const totalSale =
    calc.roznamcha.point2GreenPenSale > 0
      ? calc.roznamcha.point2GreenPenSale
      : calc.cashSaleAmount;
  const totalExpenses =
    calc.expensesTotal > 0 ? calc.expensesTotal : calc.roznamcha.point4VendorPayments;

  return {
    totalSale,
    totalExpenses,
    credits: calc.roznamcha.point6KhatayTotal,
    denominationTotal: calc.roznamcha.point7DenominationTotal,
    differenceAmount: calc.roznamcha.differenceAmount,
    point1LastLedger: calc.roznamcha.point1LastLedger,
    point3TotalAvailable: calc.roznamcha.point3TotalAvailable,
    point4VendorPayments: calc.roznamcha.point4VendorPayments,
    point5AfterPayments: calc.roznamcha.point5AfterPayments,
    theoreticalCash: calc.theoreticalCash,
    variance: calc.variance,
    totalTurnover: calc.totalTurnover,
    calculatedAt: new Date().toISOString(),
  };
};
