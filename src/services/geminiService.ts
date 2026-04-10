import { GoogleGenAI, Type } from "@google/genai";
import { PaymentMode } from "../types";

let aiClient: GoogleGenAI | null = null;

function getAIClient() {
  if (!aiClient) {
    const apiKey = "AIzaSyAYx_CTPNPpm_Nimi81ouLZTh0FoEq1OwE"; // <-- Paste your key here
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set. Please configure it in your environment variables.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export interface ExtractedTransaction {
  reason: string;
  amount: number;
  mode: PaymentMode;
  category: string;
  date: string;
}

export async function extractTransactionsFromFile(
  base64Data: string,
  mimeType: string
): Promise<ExtractedTransaction[]> {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType,
          },
        },
        "Extract all expense transactions from this bank/UPI statement (it could be Kotak Mahindra Bank, Paytm, or Google Pay). Ignore deposits/incomes/money received. Return a JSON array of objects. Each object must have: 'reason' (string, max 200 chars, usually the 'Description' or 'Transaction Details' or 'Paid to'), 'amount' (number, positive, usually 'Withdrawal' or 'Money Paid' or 'Sent'), 'mode' (string, strictly 'UPI' or 'Cash'), 'category' (string, max 50 chars, e.g., 'Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Health', 'General'), 'date' (string, ISO 8601 format e.g. '2025-12-08T14:30:00Z'. Extract the exact date and time of the transaction from the statement. If time is missing, default to 12:00:00Z).",
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              reason: { type: Type.STRING, description: "Description of the expense" },
              amount: { type: Type.NUMBER, description: "Amount spent (positive number)" },
              mode: { type: Type.STRING, description: "Must be 'UPI' or 'Cash'" },
              category: { type: Type.STRING, description: "Category of the expense" },
              date: { type: Type.STRING, description: "ISO 8601 date string of the transaction" },
            },
            required: ["reason", "amount", "mode", "category", "date"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];

    const parsed = JSON.parse(text);
    return parsed as ExtractedTransaction[];
  } catch (error: any) {
    console.error("Error extracting transactions:", error);
    throw new Error(error.message || "Failed to parse the statement. Please ensure it is a valid PDF or image of a bank/UPI statement.");
  }
}
