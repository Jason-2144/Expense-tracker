import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { Search, Trash2, Edit2, Calendar, Clock, IndianRupee, ArrowDownRight, RotateCcw, X } from 'lucide-react';
import { Transaction } from '../types';
import { cn } from '../lib/utils';

interface AllTransactionsProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onRestore: (transaction: Transaction) => void;
}

export function AllTransactions({ transactions, onDelete, onRestore }: AllTransactionsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<string>('All');

  const [deletedTx, setDeletedTx] = useState<Transaction | null>(null);
  const undoTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
    };
  }, []);

  const handleDelete = (t: Transaction) => {
    onDelete(t.id);
    setDeletedTx(t);
    if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
    undoTimeoutRef.current = setTimeout(() => {
      setDeletedTx(null);
    }, 5000);
  };

  const handleUndo = () => {
    if (deletedTx) {
      onRestore(deletedTx);
      setDeletedTx(null);
      if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
    }
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.reason.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.category && t.category.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesMode = filterMode === 'All' || t.mode === filterMode;
    return matchesSearch && matchesMode;
  });

  return (
    <div className="space-y-6 relative pb-24">
      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/10">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 text-white placeholder:text-slate-500"
          />
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {['All', 'UPI', 'Cash'].map(mode => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-colors flex-1 sm:flex-none",
                filterMode === mode 
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" 
                  : "bg-white/5 text-slate-400 border border-transparent hover:bg-white/10"
              )}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-white mb-1">No transactions found</h3>
            <p className="text-slate-400 text-sm">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            <AnimatePresence mode="popLayout">
              {filteredTransactions.map((t) => (
                <motion.div
                  key={t.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  className="p-4 sm:p-6 hover:bg-white/[0.02] transition-colors group flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                      <ArrowDownRight className="w-6 h-6 text-red-400" />
                    </div>
                    <div>
                      <h4 className="text-white font-medium text-lg">{t.reason}</h4>
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(t.date), 'MMM dd, yyyy')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(new Date(t.date), 'hh:mm a')}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                          {t.mode}
                        </span>
                        {t.category && t.category !== 'General' && (
                          <span className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-400">
                            {t.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pl-16 sm:pl-0">
                    <div className="text-right">
                      <span className="text-xl font-semibold text-white flex items-center justify-end">
                        <IndianRupee className="w-4 h-4 mr-0.5" />
                        {t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleDelete(t)}
                        className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Undo Toast */}
      <AnimatePresence>
        {deletedTx && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-navy-800 border border-white/10 shadow-2xl shadow-black/50 px-4 py-3 rounded-2xl"
          >
            <span className="text-sm text-slate-200">Transaction deleted</span>
            <div className="w-px h-4 bg-white/10" />
            <button
              onClick={handleUndo}
              className="flex items-center gap-1.5 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Undo
            </button>
            <button
              onClick={() => setDeletedTx(null)}
              className="p-1 text-slate-400 hover:text-slate-200 transition-colors ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
