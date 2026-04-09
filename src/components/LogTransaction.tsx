import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, IndianRupee, Tag, CreditCard, Banknote, Folder } from 'lucide-react';
import { PaymentMode } from '../types';

interface LogTransactionProps {
  onAdd: (transaction: { reason: string; amount: number; mode: PaymentMode; category?: string }) => void;
  onSuccess: () => void;
}

const CATEGORIES = ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Health', 'General'];

export function LogTransaction({ onAdd, onSuccess }: LogTransactionProps) {
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [category, setCategory] = useState('General');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason || !amount) return;

    onAdd({
      reason,
      amount: parseFloat(amount),
      mode,
      category,
    });

    setReason('');
    setAmount('');
    setCategory('General');
    onSuccess();
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-bl-full pointer-events-none" />
        
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">New Expense</h2>
          <p className="text-slate-400 text-sm">Track your spending to avoid financial crisis.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <IndianRupee className="h-5 w-5 text-emerald-400" />
              </div>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="glass-input w-full pl-11 pr-4 text-2xl font-semibold"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Reason</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Tag className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="glass-input w-full pl-11 pr-4"
                placeholder="What was this for?"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Category</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Folder className="h-5 w-5 text-slate-400" />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="glass-input w-full pl-11 pr-4 appearance-none bg-navy-900/50"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat} className="bg-navy-900 text-white">{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Payment Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('UPI')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all ${
                  mode === 'UPI'
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span className="font-medium">UPI</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('Cash')}
                className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all ${
                  mode === 'Cash'
                    ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span className="font-medium">Cash</span>
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold shadow-lg shadow-emerald-500/25 transition-colors flex items-center justify-center gap-2 mt-4"
          >
            <Plus className="w-5 h-5" />
            Log Transaction
          </motion.button>
        </form>
      </div>
    </div>
  );
}
