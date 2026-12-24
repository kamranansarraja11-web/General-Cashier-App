import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Support base64 image uploads up to 30MB
  app.use(express.json({ limit: '30mb' }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'General Cashier Register API',
      timestamp: new Date().toISOString(),
      hasKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Multimodal Vision endpoint to extract daily closing data from picture
  app.post('/api/ai/scan-closing', async (req, res) => {
    try {
      const { image, mimeType } = req.body;

      if (!image || typeof image !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Please provide a valid image (base64 string) to analyze.',
        });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
      }

      // Clean base64 header if present (e.g. data:image/png;base64,...)
      const cleanBase64 = image.replace(/^data:image\/[a-zA-Z+]+;base64,/, '').trim();
      const resolvedMime = mimeType || 'image/jpeg';

      const prompt = `You are a precision auditing AI for Pakistani retail stores, cash & carries, wholesale marts, and handwritten Urdu/English Roznamcha (روزنامچہ) daily closing registers.
Your task is to analyze this photo of a daily store closing register (often a two-page open notebook, handwritten chit, or summary slip) and extract all numerical financial figures into strict structured JSON.

CRITICAL PAKISTANI ROZNAMCHA REGISTER STRUCTURE (FOLLOW THIS EXACT NUMBERED SYSTEM):
Look carefully across BOTH the right page (Credit/Income/Summary/Khatay/Notes) and left page (Vendor Payments / Debits):
- Point 1 (lastClosingLedger): The top-most amount on the right page ("سابقہ میزان" / Last closing ledger amount from previous day). Strip leading "=" symbols and commas (e.g. "= 3785356" -> 3785356).
- Point 2 (greenPenSale): The sale amount written in GREEN PEN right below Point 1 (cash taken everyday from cash room). Note: If there is a primary green pen line (e.g., "= 17,00000") and an extra green pen adjustment/addition or if Point 3 is written below it, read the exact green pen amount carefully.
- Point 3 (point3Total): The total written right below the green pen amount (Point 1 + Point 2, e.g. "= 5585356").
- Point 4 & Point 8 (vendorPayments & vendorPaymentsTotal):
  - On the LEFT PAGE (often headed "بابت ماہ..." or payments given to vendors): extract EVERY numbered line (1), (2), (3)... with vendor/party name and PKR amount into roznamcha.vendorPayments (and mirror them in partyEntries as type "payment_out").
  - Point 8 is the grand total at the bottom of the left page (e.g. "= 1919423").
  - Point 4 is that same vendor payments total carried over to line 4 on the right page right below Point 3 (= 1919423).
- Point 5 (point5Balance): The balance written right below Point 4 on the right page (Point 3 - Point 4, e.g. "= 3665933").
- Point 6 (khatayItems & khatayTotal):
  - Below Point 5 on the right page is the Khatay / Credit Info section (customer/society/staff credit accounts and receivables written in Urdu/English such as Afzal Sahib, Mess Khata, Staff Khata, Aik Developer, Canal City, D.S.P, Imran Haji Bill, Eastern Advance, Office Food, Expenses, etc.).
  - Extract each line item with its name and amount into roznamcha.khatayItems. If a line has an addition like "25232+15860" or "31116+2521", sum them cleanly for that item's amount!
  - Extract the total of Khatay/Credit Info (Point 6, e.g. "= 3388384") into roznamcha.khatayTotal.
- Point 7 (notesCount & denominationTotal):
  - Below or beside Point 6 is the currency denomination breakdown of notes left after closing (e.g. "5000 x 140 = 700000", "1000 x 152 = 152000", "500 x ...", "100 x 47 = 4700", "50 x 101 = 5050", "20 x 5 = 100", "10 x 106 = 1060").
  - For notesCount: extract the integer note COUNT for 5000, 1000, 500, 100, 50, 20, 10, 1, and any loose coins/baqaya amount. Double-check that count * denomination matches the written line total!
  - Extract the written denomination total at the bottom (Point 7, e.g. "= 859110" or similar) into roznamcha.denominationTotal.
  - Also extract any "بقایا" / Baqaya amount if written separately below denominations into roznamcha.baqayaAmount.

OTHER STANDARD FIELDS:
- Date: Look at top right corner ("6-11-26" or "06 نومبر 26" or header date). Format strictly as YYYY-MM-DD (e.g., 6-11-26 -> "2026-11-06"). If year is missing, assume ${new Date().getFullYear()}.
- Ignore any overlaid tutorial annotations/black labels like "1", "2", "3", "4", "5", "6", "7", "8", "khatay/Credit info", "payments given to vendors", "denomination of notes left after day closing" — do NOT treat those overlay label digits (1..8) as part of the handwritten rupee amounts! (For example, if an overlay "7" touches "85910", read the handwritten number carefully as 85910 / 859110, NOT 859107 unless 7 was actually handwritten!)
- Summary Highlights: Provide 3 to 4 concise bullet points summarizing the extracted Roznamcha Points 1-8 and calculated Difference Amount.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: cleanBase64,
                  mimeType: resolvedMime,
                },
              },
              {
                text: prompt,
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING, description: 'YYYY-MM-DD format or empty string' },
              storeName: { type: Type.STRING, description: 'Store name found on slip if any' },
              cashierName: { type: Type.STRING, description: 'Cashier name if found' },
              previousCashBalance: { type: Type.NUMBER, description: 'Opening float or Point 1 last closing ledger amount in PKR' },
              manualCashSaleOverride: { type: Type.NUMBER, description: 'Point 2 green pen sale amount or POS cash sale in PKR' },
              bankDeposit: { type: Type.NUMBER, description: 'Cash deposited in bank from register' },
              roznamcha: {
                type: Type.OBJECT,
                properties: {
                  lastClosingLedger: { type: Type.NUMBER, description: 'Point 1: Last closing ledger amount (سابقہ میزان)' },
                  greenPenSale: { type: Type.NUMBER, description: 'Point 2: Cash sale written in green pen taken from cash room' },
                  point3Total: { type: Type.NUMBER, description: 'Point 3: Written total of Point 1 + Point 2' },
                  vendorPaymentsTotal: { type: Type.NUMBER, description: 'Point 4 / Point 8: Total payments given to vendors in the day' },
                  point5Balance: { type: Type.NUMBER, description: 'Point 5: Written result of Point 3 - Point 4' },
                  khatayTotal: { type: Type.NUMBER, description: 'Point 6: Total of khatay/credit info written on slip' },
                  denominationTotal: { type: Type.NUMBER, description: 'Point 7: Total of denomination of notes left after closing written on slip' },
                  baqayaAmount: { type: Type.NUMBER, description: 'Any Baqaya / remaining amount written below denominations' },
                  vendorPayments: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        index: { type: Type.INTEGER },
                        vendorName: { type: Type.STRING },
                        amount: { type: Type.NUMBER },
                      },
                      required: ['vendorName', 'amount'],
                    },
                  },
                  khatayItems: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        amount: { type: Type.NUMBER },
                      },
                      required: ['name', 'amount'],
                    },
                  },
                },
              },
              notesCount: {
                type: Type.OBJECT,
                properties: {
                  5000: { type: Type.INTEGER },
                  1000: { type: Type.INTEGER },
                  500: { type: Type.INTEGER },
                  100: { type: Type.INTEGER },
                  50: { type: Type.INTEGER },
                  20: { type: Type.INTEGER },
                  10: { type: Type.INTEGER },
                  1: { type: Type.INTEGER },
                  coins: { type: Type.NUMBER },
                },
              },
              expenses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      description: 'tea_refreshment | utility_diesel | staff_wages | packaging_bags | cartage_transport | store_maintenance | miscellaneous',
                    },
                    amount: { type: Type.NUMBER },
                    paidTo: { type: Type.STRING },
                    voucherNumber: { type: Type.STRING },
                  },
                  required: ['title', 'amount'],
                },
              },
              partyEntries: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    partyName: { type: Type.STRING },
                    type: { type: Type.STRING, description: 'recovery_in | payment_out' },
                    amount: { type: Type.NUMBER },
                    billNumber: { type: Type.STRING },
                    notes: { type: Type.STRING },
                  },
                  required: ['partyName', 'type', 'amount'],
                },
              },
              onlinePayments: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    customerName: { type: Type.STRING },
                    method: {
                      type: Type.STRING,
                      description: 'meezan_bank | hbl | bank_alfalah | easypaisa | jazzcash | raast | pos_card | other_bank',
                    },
                    amount: { type: Type.NUMBER },
                    referenceNumber: { type: Type.STRING },
                  },
                  required: ['method', 'amount'],
                },
              },
              closingNotes: { type: Type.STRING },
              summaryHighlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
          },
        },
      });

      const text = response.text || '{}';
      let parsedData;
      try {
        parsedData = JSON.parse(text);
      } catch (parseErr) {
        console.error('Failed to parse Gemini JSON output:', text);
        return res.status(500).json({
          success: false,
          error: 'Model response was not valid JSON. Please try another clearer image.',
        });
      }

      return res.json({
        success: true,
        data: parsedData,
      });
    } catch (err: any) {
      console.error('Gemini vision scan error:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'Failed to scan image. Please try again with a clear photo.',
      });
    }
  });

  // In development, bind Vite middlewares
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cashier Register Server active at http://0.0.0.0:${PORT}`);
  });
}

startServer();
