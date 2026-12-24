/**
 * Generates realistic canvas-rendered Pakistani store closing register slips
 * as base64 images so users can immediately test the AI vision scan feature.
 */

export interface SampleSlip {
  id: string;
  title: string;
  subtitle: string;
  generate: () => string;
}

export function generateCanvasSlip(type: 'chit' | 'thermal' | 'handwritten'): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (type === 'thermal') {
    // Thermal POS Z-Report receipt
    canvas.width = 500;
    canvas.height = 780;

    // Thermal paper off-white background
    ctx.fillStyle = '#f9fafb';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle paper grain/edges
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);

    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText('*** TARIQ SUPER STORE ***', 250, 40);
    ctx.font = '14px "Courier New", monospace';
    ctx.fillText('Branch #04 - Commercial Market, Rawalpindi', 250, 65);
    ctx.fillText('Tel: 051-4859012  |  NTN: 882910-4', 250, 85);

    ctx.fillText('------------------------------------------------', 250, 110);
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText('DAILY CASHIER CLOSING REGISTER / Z-REPORT', 250, 130);
    ctx.fillText('------------------------------------------------', 250, 150);

    ctx.textAlign = 'left';
    ctx.font = '13px "Courier New", monospace';
    const today = new Date().toISOString().split('T')[0];
    ctx.fillText(`DATE: ${today}       TIME: 22:45 PKT`, 25, 175);
    ctx.fillText('CASHIER: Muhammad Kamran     SHIFT: Evening', 25, 195);
    ctx.fillText('POS REGISTER ID: POS-REG-02', 25, 215);

    ctx.fillText('------------------------------------------------', 25, 235);
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('CASH DRAWER PHYSICAL DENOMINATIONS:', 25, 255);
    ctx.font = '13px "Courier New", monospace';

    const denoms = [
      'Rs. 5,000  x  35  =  Rs. 175,000',
      'Rs. 1,000  x 140  =  Rs. 140,000',
      'Rs.   500  x  75  =  Rs.  37,500',
      'Rs.   100  x  80  =  Rs.   8,000',
      'Rs.    50  x  60  =  Rs.   3,000',
      'Rs.    20  x  45  =  Rs.     900',
      'Rs.    10  x  70  =  Rs.     700',
      'Rs.     1  x 120  =  Rs.     120',
      'Coins (Bhan / Rezkari): Rs. 380',
    ];

    let y = 280;
    denoms.forEach((line) => {
      ctx.fillText(line, 35, y);
      y += 22;
    });

    ctx.fillText('------------------------------------------------', 25, y);
    y += 20;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('TOTAL CASH COUNTED:       Rs. 365,600', 35, y);
    y += 25;

    ctx.fillText('------------------------------------------------', 25, y);
    y += 20;
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('EXPENSES & VOUCHERS DEDUCTED:', 25, y);
    y += 20;
    ctx.font = '12px "Courier New", monospace';
    ctx.fillText('- Generator Diesel Fuel:         Rs. 3,500', 35, y);
    y += 18;
    ctx.fillText('- Staff Evening Tea & Biscuits:  Rs. 1,200', 35, y);
    y += 18;
    ctx.fillText('- Biodegradable Bags (Plastic):  Rs. 2,400', 35, y);
    y += 22;

    ctx.fillText('------------------------------------------------', 25, y);
    y += 20;
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('PARTY LEDGER & RECOVERIES:', 25, y);
    y += 20;
    ctx.font = '12px "Courier New", monospace';
    ctx.fillText('+ Recovery: Haji Bashir Wholesale:  Rs. 24,000 (HB-291)', 35, y);
    y += 18;
    ctx.fillText('- Supplier: Unilever Dist. Invoice: Rs. 35,000 (UL-902)', 35, y);
    y += 22;

    ctx.font = '12px "Courier New", monospace';
    ctx.fillText('OPENING FLOAT: Rs. 10,000 | BANK DEPOSIT: Rs. 100,000', 25, y);
    y += 25;

    ctx.font = 'italic 11px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('*** AUDITED & VERIFIED BY STORE MANAGER ***', 250, y);
    y += 18;
    ctx.fillText('Al-Madina Retail ERP System Verification', 250, y);

    return canvas.toDataURL('image/jpeg', 0.92);
  }

  if (type === 'handwritten') {
    // Handwritten Cashier Roznamcha Slip
    canvas.width = 520;
    canvas.height = 760;

    // Lined ruled paper background (light cream / beige)
    ctx.fillStyle = '#fefae0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Margin line
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(60, 0);
    ctx.lineTo(60, canvas.height);
    ctx.stroke();

    // Blue horizontal notebook lines
    ctx.strokeStyle = '#bfdbfe';
    ctx.lineWidth = 1;
    for (let lineY = 50; lineY < canvas.height; lineY += 28) {
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(canvas.width, lineY);
      ctx.stroke();
    }

    // Handwritten style text
    ctx.fillStyle = '#1e3a8a'; // Blue ink ballpoint pen
    ctx.font = 'bold 18px "Georgia", serif';
    ctx.fillText('روزنامچہ کیش کلوزنگ - Madina Store', 90, 42);

    ctx.font = '14px "Comic Sans MS", cursive, sans-serif';
    const today = new Date().toISOString().split('T')[0];
    ctx.fillText(`Date: ${today}  |  Cashier: Asif Munir`, 90, 72);

    ctx.fillText('Pichla Cash (Opening Float): Rs. 15,000', 90, 100);
    ctx.fillText('Aj ki Total Gross Sale: Rs. 420,000', 90, 128);

    ctx.font = 'bold 15px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('Notes Counting (Denominations):', 90, 156);

    ctx.font = '14px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('5000 x 48 = 240,000', 90, 184);
    ctx.fillText('1000 x 135 = 135,000', 90, 212);
    ctx.fillText('500 x 60 = 30,000', 90, 240);
    ctx.fillText('100 x 90 = 9,000', 90, 268);
    ctx.fillText('50 x 50 = 2,500', 90, 296);
    ctx.fillText('20 x 40 = 800', 90, 324);
    ctx.fillText('10 x 60 = 600', 90, 352);
    ctx.fillText('1 x 150 = 150 (Coins/Notes)', 90, 380);
    ctx.fillText('Loose Coins Bhan: Rs. 450', 90, 408);

    ctx.font = 'bold 15px "Georgia", serif';
    ctx.fillText('Total Physical Cash: Rs. 418,500', 90, 436);

    ctx.font = 'bold 14px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('Kharcha (Store Expenses):', 90, 464);
    ctx.font = '13px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('1. Chai Pani & Snacks: Rs. 1,400', 90, 492);
    ctx.fillText('2. Generator Diesel: Rs. 2,800', 90, 520);
    ctx.fillText('3. Loader Thela Rickshaw: Rs. 950', 90, 548);
    ctx.fillText('4. Staff Lunch: Rs. 1,600', 90, 576);

    ctx.font = 'bold 14px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('Party Khata / Wasooli:', 90, 604);
    ctx.font = '13px "Comic Sans MS", cursive, sans-serif';
    ctx.fillText('+ Wasooli Haji Akram: Rs. 18,500', 90, 632);
    ctx.fillText('- National Foods Payment: Rs. 28,000', 90, 660);

    ctx.fillText('Bank Deposit (Meezan Bank): Rs. 80,000', 90, 688);
    ctx.font = 'italic 12px "Georgia", serif';
    ctx.fillText('Sign Cashier: Asif  ✓  Sign Manager: Tariq Sb', 90, 716);

    return canvas.toDataURL('image/jpeg', 0.92);
  }

  // Default: Standard Cash & Carry Evening Chit
  canvas.width = 500;
  canvas.height = 740;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = '#065f46';
  ctx.fillRect(14, 14, canvas.width - 28, 60);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillText('AL-MADINA CASH & CARRY', 250, 40);
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillText('DAILY CASHIER CLOSING SLIP', 250, 60);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1f2937';
  const today = new Date().toISOString().split('T')[0];
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`DATE: ${today}    CASHIER: Kamran Khan    SHIFT: Close`, 30, 95);

  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, 105);
  ctx.lineTo(470, 105);
  ctx.stroke();

  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#047857';
  ctx.fillText('CURRENCY DENOMINATION BREAKDOWN (PKR)', 30, 125);

  const items = [
    ['Rs. 5,000 Notes', '26', 'Rs. 130,000'],
    ['Rs. 1,000 Notes', '110', 'Rs. 110,000'],
    ['Rs. 500 Notes', '64', 'Rs. 32,000'],
    ['Rs. 100 Notes', '85', 'Rs. 8,500'],
    ['Rs. 50 Notes', '52', 'Rs. 2,600'],
    ['Rs. 20 Notes', '35', 'Rs. 700'],
    ['Rs. 10 Notes', '65', 'Rs. 650'],
    ['Rs. 1 Notes / Count', '90', 'Rs. 90'],
    ['Coins / Bhan Amount', '1', 'Rs. 460'],
  ];

  ctx.font = '12px monospace';
  let curY = 148;
  items.forEach(([label, count, subtotal]) => {
    ctx.fillStyle = '#374151';
    ctx.fillText(label, 35, curY);
    ctx.fillText(`x ${count}`, 230, curY);
    ctx.textAlign = 'right';
    ctx.fillText(subtotal, 460, curY);
    ctx.textAlign = 'left';
    curY += 21;
  });

  ctx.strokeStyle = '#059669';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(30, curY);
  ctx.lineTo(470, curY);
  ctx.stroke();
  curY += 20;

  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#065f46';
  ctx.fillText('TOTAL CASH DRAWER:', 35, curY);
  ctx.textAlign = 'right';
  ctx.fillText('Rs. 285,000', 460, curY);
  ctx.textAlign = 'left';
  curY += 28;

  ctx.fillStyle = '#b91c1c';
  ctx.fillText('STORE EXPENSES PAID FROM CASH:', 30, curY);
  curY += 18;
  ctx.font = '11px monospace';
  ctx.fillStyle = '#374151';
  ctx.fillText('1. Diesel Generator: Rs. 2,500', 35, curY);
  curY += 16;
  ctx.fillText('2. Tea & Refreshment: Rs. 1,150', 35, curY);
  curY += 16;
  ctx.fillText('3. Shopper Bags (5pk): Rs. 3,200', 35, curY);
  curY += 24;

  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#1d4ed8';
  ctx.fillText('PARTY LEDGER TRANSACTIONS:', 30, curY);
  curY += 18;
  ctx.font = '11px monospace';
  ctx.fillStyle = '#374151';
  ctx.fillText('+ Cash Recovery: Al-Rehman Mart: Rs. 15,000', 35, curY);
  curY += 16;
  ctx.fillText('- Vendor Payment: Nestle Milk: Rs. 21,000', 35, curY);
  curY += 24;

  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#374151';
  ctx.fillText('Opening Float: Rs. 10,000  |  Bank Deposit: Rs. 50,000', 30, curY);
  curY += 22;
  ctx.font = '10px sans-serif';
  ctx.fillStyle = '#6b7280';
  ctx.fillText('Closing Slip generated for record keeping and manager audit.', 30, curY);

  return canvas.toDataURL('image/jpeg', 0.92);
}
