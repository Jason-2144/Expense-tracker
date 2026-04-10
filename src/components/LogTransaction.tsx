import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Plus, IndianRupee, Tag, CreditCard, Banknote, Folder, UploadCloud, Loader2 } from 'lucide-react';
import { PaymentMode } from '../types';
import { extractTransactionsFromFile } from '../services/geminiService';

interface LogTransactionProps {
  onAdd: (transaction: { reason: string; amount: number; mode: PaymentMode; category: string }) => void;
  onAddBulk: (transactions: { reason: string; amount: number; mode: PaymentMode; category: string; date: string }[]) => Promise<void>;
  onSuccess: () => void;
}

const CATEGORIES = ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Health', 'General'];

export function LogTransaction({ onAdd, onAddBulk, onSuccess }: LogTransactionProps) {
  const [reason, setReason] = useState('');
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<PaymentMode>('UPI');
  const [category, setCategory] = useState('General');
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const base64String = (event.target?.result as string).split(',')[1];
          const mimeType = file.type;
          
          const extracted = await extractTransactionsFromFile(base64String, mimeType);
          
          if (extracted.length === 0) {
            setUploadError("No expenses found in the document.");
            setIsUploading(false);
            return;
          }

          // Ensure mode is strictly UPI or Cash, and date exists
          const sanitized = extracted.map(t => ({
            ...t,
            mode: (t.mode === 'Cash' || t.mode === 'UPI') ? t.mode : 'UPI',
            date: t.date || new Date().toISOString()
          }));

          await onAddBulk(sanitized);
          setIsUploading(false);
          onSuccess();
        } catch (err: any) {
          setUploadError(err.message || "Failed to process the document.");
          setIsUploading(false);
        }
      };
      reader.onerror = () => {
        setUploadError("Failed to read the file.");
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setUploadError("An unexpected error occurred.");
      setIsUploading(false);
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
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

      <div className="glass-panel rounded-3xl p-6 relative overflow-hidden">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-white">Bulk Import</h3>
          <p className="text-slate-400 text-sm">Upload a bank or UPI statement (PDF, Image) to automatically extract expenses.</p>
        </div>
        
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="application/pdf,image/jpeg,image/png,image/webp"
          className="hidden" 
        />
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
              Scanning Document...
            </>
          ) : (
            <>
              <UploadCloud className="w-5 h-5 text-emerald-400" />
              Upload Statement
            </>
          )}
        </motion.button>

        {uploadError && (
          <p className="mt-3 text-sm text-red-400 text-center">{uploadError}</p>
        )}
      </div>
    </div>
  );
}
