export const formatPKR = (amount: number, showPrefix: boolean = true): string => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return showPrefix ? 'Rs. 0' : '0';
  }
  const formatted = Math.round(amount).toLocaleString('en-PK');
  return showPrefix ? `Rs. ${formatted}` : formatted;
};

export const formatDateDisplay = (dateString: string): string => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const getCategoryLabel = (category: string): string => {
  const map: Record<string, string> = {
    tea_refreshment: 'Chai & Refreshment',
    utility_diesel: 'Electricity / Generator Diesel',
    staff_wages: 'Staff Wages / Peshgi',
    packaging_bags: 'Shopper Bags & Packaging',
    cartage_transport: 'Cartage & Delivery',
    store_maintenance: 'Cleaning & Maintenance',
    miscellaneous: 'Miscellaneous Petty Cash',
  };
  return map[category] || category;
};

export const getPaymentMethodLabel = (method: string): string => {
  const map: Record<string, string> = {
    meezan_bank: 'Meezan Bank Transfer',
    hbl: 'HBL Konnect / Transfer',
    bank_alfalah: 'Bank Alfalah Transfer',
    easypaisa: 'EasyPaisa Wallet / QR',
    jazzcash: 'JazzCash Wallet / QR',
    raast: 'Raast P2M / Instant',
    pos_card: 'Debit / Credit Card (POS)',
    other_bank: 'Other Online Transfer',
  };
  return map[method] || method;
};
