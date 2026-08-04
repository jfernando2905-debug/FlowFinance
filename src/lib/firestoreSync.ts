import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
  writeBatch
} from 'firebase/firestore';
import { db } from './firebase';
import { Transaction, Category, SavingsGoal } from '../types';

/**
 * Subscribe to user transactions in real time
 */
export function subscribeToTransactions(
  uid: string,
  onUpdate: (transactions: Transaction[]) => void
) {
  const transRef = collection(db, 'users', uid, 'transactions');
  return onSnapshot(
    transRef,
    (snapshot) => {
      const items: Transaction[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          description: data.description || '',
          amount: data.amount || 0,
          date: data.date || '',
          type: data.type || 'expense',
          category: data.category || data.categoryId || 'cat_outros',
          status: data.status || 'paid',
          isRecurring: Boolean(data.isRecurring),
          isInstallment: Boolean(data.isInstallment),
          installmentGroupId: data.installmentGroupId,
          currentInstallment: data.currentInstallment,
          totalInstallments: data.totalInstallments,
          originalTotalAmount: data.originalTotalAmount,
          notes: data.notes || '',
          createdAt: data.createdAt || new Date().toISOString()
        });
      });
      // Sort newest first
      items.sort((a, b) => b.date.localeCompare(a.date));
      onUpdate(items);
    },
    (error) => {
      console.error('Error listening to transactions:', error);
    }
  );
}

/**
 * Subscribe to user custom categories in real time
 */
export function subscribeToCategories(
  uid: string,
  onUpdate: (categories: Category[]) => void
) {
  const catRef = collection(db, 'users', uid, 'categories');
  return onSnapshot(
    catRef,
    (snapshot) => {
      const items: Category[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        items.push({
          id: docSnap.id,
          name: data.name || '',
          type: data.type || 'expense',
          color: data.color || '#64748b',
          icon: data.icon || 'MoreHorizontal'
        });
      });
      onUpdate(items);
    },
    (error) => {
      console.error('Error listening to categories:', error);
    }
  );
}

/**
 * Subscribe to user savings goals in real time
 */
export function subscribeToSavingsGoals(
  uid: string,
  onUpdate: (goals: Record<string, SavingsGoal>) => void
) {
  const goalsRef = collection(db, 'users', uid, 'savingsGoals');
  return onSnapshot(
    goalsRef,
    (snapshot) => {
      const map: Record<string, SavingsGoal> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        map[docSnap.id] = {
          monthKey: docSnap.id,
          title: data.title || 'Meta de Economia Mensal',
          targetAmount: typeof data.targetAmount === 'number' ? data.targetAmount : 2000
        };
      });
      onUpdate(map);
    },
    (error) => {
      console.error('Error listening to savings goals:', error);
    }
  );
}

/**
 * Save / Update a single transaction in Firestore
 */
export async function saveTransactionFirestore(uid: string, transaction: Transaction) {
  try {
    const docRef = doc(db, 'users', uid, 'transactions', transaction.id);
    await setDoc(docRef, {
      ...transaction,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error saving transaction to Firestore:', error);
    throw error;
  }
}

/**
 * Delete a transaction from Firestore
 */
export async function deleteTransactionFirestore(uid: string, transactionId: string) {
  try {
    const docRef = doc(db, 'users', uid, 'transactions', transactionId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting transaction from Firestore:', error);
    throw error;
  }
}

/**
 * Save / Update a category in Firestore
 */
export async function saveCategoryFirestore(uid: string, category: Category) {
  try {
    const docRef = doc(db, 'users', uid, 'categories', category.id);
    await setDoc(docRef, category, { merge: true });
  } catch (error) {
    console.error('Error saving category to Firestore:', error);
    throw error;
  }
}

/**
 * Delete a category from Firestore
 */
export async function deleteCategoryFirestore(uid: string, categoryId: string) {
  try {
    const docRef = doc(db, 'users', uid, 'categories', categoryId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting category from Firestore:', error);
    throw error;
  }
}

/**
 * Save / Update a savings goal in Firestore
 */
export async function saveSavingsGoalFirestore(
  uid: string,
  monthKey: string,
  goal: { title: string; targetAmount: number }
) {
  try {
    const docRef = doc(db, 'users', uid, 'savingsGoals', monthKey);
    await setDoc(
      docRef,
      {
        monthKey,
        title: goal.title,
        targetAmount: goal.targetAmount,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error saving savings goal to Firestore:', error);
    throw error;
  }
}

/**
 * Initialize new user data in Firestore if user has no transactions yet
 */
export async function seedInitialUserDataIfNeeded(
  uid: string,
  defaultTransactions: Transaction[],
  defaultCategories: Category[],
  defaultSavingsGoals: Record<string, SavingsGoal>
) {
  try {
    const transRef = collection(db, 'users', uid, 'transactions');
    const snapshot = await getDocs(transRef);
    if (!snapshot.empty) {
      return; // User already has data
    }

    const batch = writeBatch(db);

    // Seed non-sample transactions if any
    defaultTransactions
      .filter((t) => !t.id || !t.id.startsWith('sample_'))
      .forEach((t) => {
        const docRef = doc(db, 'users', uid, 'transactions', t.id);
        batch.set(docRef, t);
      });

    // Seed custom/system categories
    defaultCategories.forEach((c) => {
      const docRef = doc(db, 'users', uid, 'categories', c.id);
      batch.set(docRef, c);
    });

    // Seed savings goals
    Object.keys(defaultSavingsGoals).forEach((key) => {
      const docRef = doc(db, 'users', uid, 'savingsGoals', key);
      batch.set(docRef, defaultSavingsGoals[key]);
    });

    await batch.commit();
  } catch (error) {
    console.error('Error seeding initial Firestore user data:', error);
  }
}
