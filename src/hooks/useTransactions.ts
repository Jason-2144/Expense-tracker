import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, query, orderBy, writeBatch, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { Transaction } from '../types';

export function useTransactions(userId: string | undefined) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const path = `users/${userId}/transactions`;
    const q = query(collection(db, path), orderBy('date', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedTransactions: Transaction[] = [];
      snapshot.forEach((doc) => {
        fetchedTransactions.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      setTransactions(fetchedTransactions);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'date'>) => {
    if (!userId) return;
    const path = `users/${userId}/transactions`;
    try {
      await addDoc(collection(db, path), {
        ...transaction,
        userId,
        date: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const addBulkTransactions = async (newTransactions: Omit<Transaction, 'id'>[]) => {
    if (!userId) return;
    const path = `users/${userId}/transactions`;
    try {
      const batch = writeBatch(db);
      newTransactions.forEach((transaction) => {
        const docRef = doc(collection(db, path));
        batch.set(docRef, {
          ...transaction,
          userId,
          date: transaction.date || new Date().toISOString(),
        });
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!userId) return;
    const path = `users/${userId}/transactions/${id}`;
    try {
      await deleteDoc(doc(db, `users/${userId}/transactions`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const restoreTransaction = async (transaction: Transaction) => {
    if (!userId) return;
    const path = `users/${userId}/transactions/${transaction.id}`;
    try {
      await setDoc(doc(db, `users/${userId}/transactions`, transaction.id), {
        reason: transaction.reason,
        amount: transaction.amount,
        mode: transaction.mode,
        category: transaction.category || 'General',
        date: transaction.date,
        userId
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const editTransaction = async (id: string, updated: Partial<Transaction>) => {
    if (!userId) return;
    const path = `users/${userId}/transactions/${id}`;
    try {
      await updateDoc(doc(db, `users/${userId}/transactions`, id), updated);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return {
    transactions,
    loading,
    addTransaction,
    addBulkTransactions,
    deleteTransaction,
    restoreTransaction,
    editTransaction
  };
}
