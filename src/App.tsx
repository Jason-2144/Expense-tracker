import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, signInWithGoogle } from './firebase';
import { Layout } from './components/Layout';
import { LogTransaction } from './components/LogTransaction';
import { AllTransactions } from './components/AllTransactions';
import { MonthlyCheck } from './components/MonthlyCheck';
import { useTransactions } from './hooks/useTransactions';
import { Wallet, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('log');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setLoginError(null);
    try {
      await signInWithGoogle();
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        setLoginError("The sign-in popup was closed before completing. Please try again.");
      } else if (error.code === 'auth/unauthorized-domain') {
        setLoginError("This domain is not authorized for OAuth. Please ensure Firebase is configured correctly.");
      } else {
        setLoginError("Login failed. If you are in the preview window, your browser might be blocking the popup. Please click the 'Open in new tab' icon (top right) and try again.");
      }
    }
  };

  const { transactions, loading, addTransaction, addBulkTransactions, deleteTransaction, restoreTransaction } = useTransactions(user?.uid);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center">
        <div className="animate-pulse w-16 h-16 rounded-2xl bg-emerald-500/20 flex items-center justify-center">
          <Wallet className="w-8 h-8 text-emerald-500" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-blue-500/10 rounded-full blur-[128px] pointer-events-none" />
        
        <div className="glass-panel p-8 rounded-3xl max-w-md w-full text-center relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 mx-auto mb-6">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Expense Tracker</h1>
          <p className="text-slate-400 mb-8">Sign in to sync your transactions securely across all devices.</p>
          
          {loginError && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-left">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-sm text-red-200">{loginError}</p>
            </div>
          )}

          <button
            onClick={handleLogin}
            className="w-full py-4 bg-white text-navy-900 hover:bg-slate-100 rounded-xl font-semibold shadow-lg transition-colors flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} user={user}>
      {activeTab === 'log' && (
        <LogTransaction 
          onAdd={addTransaction} 
          onAddBulk={addBulkTransactions}
          onSuccess={() => setActiveTab('all')} 
        />
      )}
      {activeTab === 'all' && (
        <AllTransactions 
          transactions={transactions} 
          onDelete={deleteTransaction} 
          onRestore={restoreTransaction}
        />
      )}
      {activeTab === 'monthly' && (
        <MonthlyCheck transactions={transactions} />
      )}
    </Layout>
  );
}
