export type PaymentMode = 'Cash' | 'UPI';

export interface Transaction {
  id: string;
  reason: string;
  amount: number;
  mode: PaymentMode;
  category?: string;
  date: string; // ISO string
}
