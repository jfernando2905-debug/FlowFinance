import React, { useState, useEffect, useMemo } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, logoutUser, handleAuthRedirectResult } from './lib/firebase';
import {
  subscribeToTransactions,
  subscribeToCategories,
  subscribeToSavingsGoals,
  subscribeToCreditCards,
  saveTransactionFirestore,
  deleteTransactionFirestore,
  saveCategoryFirestore,
  deleteCategoryFirestore,
  saveSavingsGoalFirestore,
  saveCreditCardFirestore,
  deleteCreditCardFirestore,
  seedInitialUserDataIfNeeded
} from './lib/firestoreSync';
import {
  ActiveTab,
  Category,
  FilterOptions,
  MonthSummary,
  NotificationItem,
  Transaction,
  PaymentStatus,
  SavingsGoal,
  CreditCard,
  DateRange
} from './types';
import {
  getStoredTransactions,
  saveTransactions,
  getStoredCategories,
  saveCategories,
  resetToSampleData,
  getStoredSavingsGoals,
  saveSavingsGoal,
  getStoredCreditCards,
  saveCreditCards
} from './utils/storage';

import {
  getCurrentMonthKey,
  getDaysRemaining,
  generateInstallmentDates,
  getMonthKeyFromDate
} from './utils/formatters';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { RecurringExpenses } from './components/RecurringExpenses';
import { Reports } from './components/Reports';
import { TransactionModal } from './components/TransactionModal';
import { NotificationCenter } from './components/NotificationCenter';
import { ConfirmModal } from './components/ConfirmModal';
import { CategoryManager } from './components/CategoryManager';
import { SavingsGoalModal } from './components/SavingsGoalModal';
import { CreditCardInvoices } from './components/CreditCardInvoices';
import { PendingExpenses } from './components/PendingExpenses';
import { CreditCardModal } from './components/CreditCardModal';
import { PwaInstallModal } from './components/PwaInstallModal';
import { LoginScreen } from './components/LoginScreen';
import { CheckCircle2, RotateCcw, Wallet, Smartphone, X } from 'lucide-react';
import { isCreditCardCategory, isTransactionOverdue, calculateCreditCardInvoiceDetails, ensureCreditCardInfo } from './utils/creditCard';


export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isGuestMode, setIsGuestMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('flowfinance_guest_mode') === 'true' || !!localStorage.getItem('flowfinance_local_user');
    }
    return false;
  });
  const [showPwaBanner, setShowPwaBanner] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('flowfinance_dismissed_pwa_banner') !== 'true';
    }
    return true;
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentMonthKey, setCurrentMonthKey] = useState<string>(getCurrentMonthKey());
  const [customDateRange, setCustomDateRange] = useState<DateRange | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('flowfinance_theme');
      if (saved) return saved === 'dark';
    }
    return true;
  });

  const [showValues, setShowValues] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('flowfinance_show_values');
      return stored === null ? true : stored === 'true';
    }
    return true;
  });

  const handleToggleShowValues = () => {
    setShowValues((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('flowfinance_show_values', String(next));
      }
      return next;
    });
  };

  // Sync document element class with dark mode state
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('flowfinance_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('flowfinance_theme', 'light');
    }
  }, [isDarkMode]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals & Drawers state
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isGoalContributionModal, setIsGoalContributionModal] = useState(false);
  
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);

  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Financial Goals state
  const [savingsGoals, setSavingsGoals] = useState<Record<string, SavingsGoal>>({});
  const [isSavingsGoalModalOpen, setIsSavingsGoalModalOpen] = useState(false);

  // Credit Card state
  const [creditCards, setCreditCards] = useState<CreditCard[]>([]);
  const [isCreditCardModalOpen, setIsCreditCardModalOpen] = useState(false);
  const [editingCreditCard, setEditingCreditCard] = useState<CreditCard | null>(null);

  // PWA Install state
  const [isPwaModalOpen, setIsPwaModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  // Load initial local data
  useEffect(() => {
    // Apply stored data on mount
    const loadedTransactions = getStoredTransactions();
    const loadedCategories = getStoredCategories();
    const loadedGoals = getStoredSavingsGoals();
    const loadedCards = getStoredCreditCards();
    setTransactions(loadedTransactions);
    setCategories(loadedCategories);
    setSavingsGoals(loadedGoals);
    setCreditCards(loadedCards);
  }, []);

  // Firebase Auth listener and Firestore real-time sync
  useEffect(() => {
    // Safety timeout: Ensure authLoading never stays stuck true for more than 4s
    const loadingTimeout = setTimeout(() => {
      setAuthLoading(false);
    }, 4000);

    // Process redirect sign-in result if returning from Google Auth redirect
    handleAuthRedirectResult()
      .catch(err => console.warn("Notice: redirect auth result check:", err));

    let unsubTrans: (() => void) | null = null;
    let unsubCat: (() => void) | null = null;
    let unsubGoals: (() => void) | null = null;
    let unsubCards: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      clearTimeout(loadingTimeout);
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        setIsGuestMode(false);
        showToast(`Conectado como ${currentUser.displayName || currentUser.email || 'Usuário'}`);

        // Seed initial data asynchronously in background without blocking UI render
        const localTrans = getStoredTransactions();
        const localCats = getStoredCategories();
        const localGoals = getStoredSavingsGoals();
        const localCards = getStoredCreditCards();
        seedInitialUserDataIfNeeded(currentUser.uid, localTrans, localCats, localGoals, localCards)
          .catch(err => console.warn("Background seed warning:", err));

        // Subscribe to user Firestore collections
        unsubTrans = subscribeToTransactions(currentUser.uid, (remoteTrans) => {
          if (remoteTrans && remoteTrans.length > 0) {
            setTransactions(remoteTrans);
            saveTransactions(remoteTrans);
          }
        });

        unsubCat = subscribeToCategories(currentUser.uid, (remoteCats) => {
          if (remoteCats && remoteCats.length > 0) {
            setCategories(remoteCats);
            saveCategories(remoteCats);
          }
        });

        unsubGoals = subscribeToSavingsGoals(currentUser.uid, (remoteGoals) => {
          if (remoteGoals && Object.keys(remoteGoals).length > 0) {
            setSavingsGoals(remoteGoals);
          }
        });

        unsubCards = subscribeToCreditCards(currentUser.uid, (remoteCards) => {
          if (remoteCards && remoteCards.length > 0) {
            setCreditCards(remoteCards);
            saveCreditCards(remoteCards);
          }
        });
      } else {
        // Unsubscribe remote listeners when logged out
        if (unsubTrans) unsubTrans();
        if (unsubCat) unsubCat();
        if (unsubGoals) unsubGoals();
        if (unsubCards) unsubCards();

        // Restore local storage fallback data
        setTransactions(getStoredTransactions());
        setCategories(getStoredCategories());
        setSavingsGoals(getStoredSavingsGoals());
        setCreditCards(getStoredCreditCards());
      }
    });

    return () => {
      clearTimeout(loadingTimeout);
      unsubscribeAuth();
      if (unsubTrans) unsubTrans();
      if (unsubCat) unsubCat();
      if (unsubGoals) unsubGoals();
      if (unsubCards) unsubCards();
    };
  }, []);

  // Google Sign-In Handler
  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error: any) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  // Logout Handler
  const handleLogout = async () => {
    try {
      await logoutUser();
      localStorage.removeItem('flowfinance_guest_mode');
      localStorage.removeItem('flowfinance_local_user');
      setIsGuestMode(false);
      showToast('Sessão encerrada.');
    } catch (error) {
      console.error('Logout error:', error);
      localStorage.removeItem('flowfinance_guest_mode');
      localStorage.removeItem('flowfinance_local_user');
      setIsGuestMode(false);
    }
  };

  // Detect PWA Installation environment
  useEffect(() => {
    // Check if running in standalone mode (already installed PWA)
    const isInStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(isInStandalone);

    // Check if device is iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Listen for Chrome/Android beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Helper to handle saving financial goal
  const handleSaveSavingsGoal = async (
    monthKey: string,
    goalData: { title: string; targetAmount: number },
    applyToAll: boolean
  ) => {
    let updated = saveSavingsGoal(monthKey, goalData);
    if (applyToAll) {
      updated = saveSavingsGoal('default', goalData);
    }
    setSavingsGoals(updated);

    if (user) {
      await saveSavingsGoalFirestore(user.uid, monthKey, goalData);
      if (applyToAll) {
        await saveSavingsGoalFirestore(user.uid, 'default', goalData);
      }
    }

    showToast('Meta de economia atualizada com sucesso!');
  };

  // Get current month goal or default fallback
  const currentSavingsGoal: SavingsGoal = savingsGoals[currentMonthKey] ||
    savingsGoals['default'] || {
      monthKey: currentMonthKey,
      title: 'Meta de Economia Mensal',
      targetAmount: 2000,
    };

  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('flowfinance_dismissed_notifs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleClearAllNotifications = () => {
    const currentIds = notifications.map((n) => n.id);
    const updated = Array.from(new Set([...dismissedNotifIds, ...currentIds]));
    setDismissedNotifIds(updated);
    try {
      localStorage.setItem('flowfinance_dismissed_notifs', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    showToast('Notificações limpas.');
  };

  const handleDismissNotification = (id: string) => {
    const updated = Array.from(new Set([...dismissedNotifIds, id]));
    setDismissedNotifIds(updated);
    try {
      localStorage.setItem('flowfinance_dismissed_notifs', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const [filters, setFilters] = useState<FilterOptions>({
    monthKey: currentMonthKey,
    searchQuery: '',
    category: 'all',
    type: 'all',
    status: 'all',
  });

  // Sync filters month key when user navigates month
  useEffect(() => {
    setFilters((prev) => ({ ...prev, monthKey: currentMonthKey }));
  }, [currentMonthKey]);

  // Dark mode toggle
  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Toast notification helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Filter transactions for the selected month or custom date range
  const monthTransactions = useMemo(() => {
    if (customDateRange) {
      return transactions.filter(
        (t) => t.date >= customDateRange.startDate && t.date <= customDateRange.endDate
      );
    }
    return transactions.filter((t) => getMonthKeyFromDate(t.date) === currentMonthKey);
  }, [transactions, currentMonthKey, customDateRange]);

  // Pending expenses count for navigation badges
  const pendingBillsCount = useMemo(() => {
    return transactions.filter((t) => t.type === 'expense' && t.status === 'pending').length;
  }, [transactions]);

  // Calculate Month Summary metrics
  const monthSummary: MonthSummary = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    let paidExpenses = 0;
    let pendingExpenses = 0;
    let paidIncome = 0;
    let pendingIncome = 0;
    let recurringExpensesTotal = 0;

    monthTransactions.forEach((t) => {
      if (t.type === 'income') {
        totalIncome += t.amount;
        if (t.status === 'paid') paidIncome += t.amount;
        else pendingIncome += t.amount;
      } else {
        totalExpenses += t.amount;
        if (t.status === 'paid') paidExpenses += t.amount;
        else pendingExpenses += t.amount;

        if (t.isRecurring) {
          recurringExpensesTotal += t.amount;
        }
      }
    });

    // Calculate accumulated balance from all prior months (monthKey < currentMonthKey)
    let previousBalance = 0;
    transactions.forEach((t) => {
      const tMonthKey = getMonthKeyFromDate(t.date);
      if (tMonthKey < currentMonthKey) {
        if (t.type === 'income') {
          previousBalance += t.amount;
        } else {
          previousBalance -= t.amount;
        }
      }
    });

    const netBalance = totalIncome - totalExpenses;
    const accumulatedBalance = previousBalance + netBalance;

    return {
      monthKey: currentMonthKey,
      totalIncome,
      totalExpenses,
      netBalance,
      previousBalance,
      accumulatedBalance,
      paidExpenses,
      pendingExpenses,
      paidIncome,
      pendingIncome,
      recurringExpensesTotal,
    };
  }, [monthTransactions, transactions, currentMonthKey]);

  // Compute Notifications for pending or due items
  const notifications: NotificationItem[] = useMemo(() => {
    return transactions
      .filter((t) => t.status === 'pending')
      .map((t) => {
        const isCard = isCreditCardCategory(t.category, categories) || Boolean(t.cardId);
        const card = creditCards.find((c) => c.id === t.cardId);
        const details = t.creditCardInfo || (isCard ? calculateCreditCardInvoiceDetails(t.date, card?.closingDay || 26, card?.dueDay || 0, t.cardId) : null);
        const todayISO = new Date().toISOString().substring(0, 10);

        let effectiveDueDate = t.date;
        let daysLeft = getDaysRemaining(t.date);
        let isOverdue = false;

        if (isCard && details) {
          effectiveDueDate = details.dueDate;
          // Rule: If credit card invoice is not closed yet (closingDate > todayISO), NOT overdue
          if (details.closingDate > todayISO) {
            isOverdue = false;
            daysLeft = Math.max(0, getDaysRemaining(details.dueDate));
          } else {
            daysLeft = getDaysRemaining(details.dueDate);
            isOverdue = daysLeft < 0;
          }
        } else {
          isOverdue = daysLeft < 0;
        }

        let type: 'due_soon' | 'overdue' | 'reminder' = 'reminder';
        if (isOverdue) {
          type = 'overdue';
        } else if (daysLeft <= 7) {
          type = 'due_soon';
        }

        const isIncome = t.type === 'income';
        const title = isIncome
          ? `Receita a receber: ${t.description}`
          : isCard
          ? `Cartão (${details ? details.invoiceMonthKey : ''}): ${t.description}`
          : `Conta a vencer: ${t.description}`;

        const desc = isOverdue
          ? `Atrasado há ${Math.abs(daysLeft)} dia(s) (${effectiveDueDate})`
          : daysLeft === 0
          ? 'Vence HOJE!'
          : `Vence em ${daysLeft} dia(s)`;

        const id = `notif_${t.id}`;

        return {
          id,
          transactionId: t.id,
          title,
          description: desc,
          dueDate: effectiveDueDate,
          amount: t.amount,
          type,
          daysLeft,
          read: dismissedNotifIds.includes(id),
        };
      })
      .filter((n) => !n.read)
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [transactions, categories, creditCards, dismissedNotifIds]);

  // Handle Save (Create or Update)
  const handleSaveTransaction = async (data: Partial<Transaction> & { totalInstallmentsCount?: number }) => {
    let updatedList = [...transactions];
    let itemsToSave: Transaction[] = [];

    if (editingTransaction) {
      const isSeries = Boolean(editingTransaction.isInstallment) || Boolean(editingTransaction.installmentGroupId) || Boolean(data.isInstallment);

      let sisterItems: Transaction[] = [];
      if (editingTransaction.installmentGroupId) {
        sisterItems = transactions.filter((t) => t.installmentGroupId === editingTransaction.installmentGroupId);
      } else if (editingTransaction.isInstallment) {
        const targetBaseDesc = editingTransaction.description.replace(/\s*\(Parc\.\s*\d+[\/\sde]+\d+\)/i, '').trim();
        sisterItems = transactions.filter((t) => {
          if (!t.isInstallment) return false;
          const tBaseDesc = t.description.replace(/\s*\(Parc\.\s*\d+[\/\sde]+\d+\)/i, '').trim();
          return tBaseDesc === targetBaseDesc && t.totalInstallments === editingTransaction.totalInstallments;
        });
      }

      if (sisterItems.length > 0 && isSeries) {
        // Multi-installment update: propagate changes across all sister installments!
        const groupId = editingTransaction.installmentGroupId || sisterItems[0].installmentGroupId || `grp_${Date.now()}`;

        const baseDesc = (data.description || editingTransaction.description)
          .replace(/\s*\(Parc\.\s*\d+[\/\sde]+\d+\)/i, '')
          .trim();

        const totalCount = data.totalInstallmentsCount || editingTransaction.totalInstallments || sisterItems.length;

        const totalAmount = data.amount !== undefined ? data.amount : (editingTransaction.originalTotalAmount || (editingTransaction.amount * totalCount));
        const perInstallmentAmount = totalAmount / totalCount;

        const purchaseDate = data.date || editingTransaction.date;
        const installmentDates = generateInstallmentDates(purchaseDate, totalCount);

        const sortedSisters = [...sisterItems].sort((a, b) => (a.currentInstallment || 1) - (b.currentInstallment || 1));

        const newSisterRecords: Transaction[] = [];

        for (let idx = 0; idx < totalCount; idx++) {
          const instNum = idx + 1;
          const existingSister = sortedSisters[idx];

          let record: Transaction = {
            id: existingSister ? existingSister.id : `trans_${Date.now()}_${instNum}`,
            description: `${baseDesc} (Parc. ${instNum}/${totalCount})`,
            amount: perInstallmentAmount,
            type: data.type || editingTransaction.type,
            category: data.category || editingTransaction.category,
            subCategory: data.subCategory !== undefined ? data.subCategory : editingTransaction.subCategory,
            cardId: data.cardId !== undefined ? data.cardId : editingTransaction.cardId,
            date: installmentDates[idx] || purchaseDate,
            status: existingSister ? existingSister.status : (idx === 0 ? (data.status || 'paid') : 'pending'),
            isInstallment: true,
            installmentGroupId: groupId,
            currentInstallment: instNum,
            totalInstallments: totalCount,
            originalTotalAmount: totalAmount,
            notes: data.notes !== undefined ? data.notes : editingTransaction.notes,
            createdAt: existingSister?.createdAt || new Date().toISOString(),
          };

          if (existingSister && existingSister.id === editingTransaction.id && data.status) {
            record.status = data.status;
          }

          record = ensureCreditCardInfo(record, categories, creditCards);
          newSisterRecords.push(record);
        }

        const sisterIds = new Set(sisterItems.map((s) => s.id));
        updatedList = updatedList.filter((t) => !sisterIds.has(t.id));
        updatedList = [...newSisterRecords, ...updatedList];

        itemsToSave = newSisterRecords;
        showToast(`Todas as ${totalCount} parcelas da compra foram atualizadas!`);
      } else {
        // Single transaction update
        let updatedItem = {
          ...editingTransaction,
          ...data,
          cardId: data.cardId,
          amount: data.amount !== undefined ? data.amount : editingTransaction.amount
        } as Transaction;

        if (!data.cardId && !isCreditCardCategory(updatedItem.category, categories)) {
          delete updatedItem.cardId;
          delete updatedItem.creditCardInfo;
        } else {
          updatedItem = ensureCreditCardInfo(updatedItem, categories, creditCards);
        }

        updatedList = updatedList.map((t) =>
          t.id === editingTransaction.id ? updatedItem : t
        );
        itemsToSave.push(updatedItem);
        showToast('Lançamento atualizado com sucesso!');
      }
    } else {
      // Create new transaction
      if (data.isInstallment && data.totalInstallmentsCount && data.totalInstallmentsCount > 1) {
        // Generate Installments across subsequent months
        const totalCount = data.totalInstallmentsCount;
        const totalAmount = data.amount || 0;
        const perInstallmentAmount = totalAmount / totalCount;
        const groupId = `grp_${Date.now()}`;
        const installmentDates = generateInstallmentDates(data.date || new Date().toISOString().substring(0, 10), totalCount);

        const newInstallmentRecords: Transaction[] = installmentDates.map((instDate, idx) => {
          const instNum = idx + 1;
          const record: Transaction = {
            id: `trans_${Date.now()}_${instNum}`,
            description: `${data.description} (Parc. ${instNum}/${totalCount})`,
            amount: perInstallmentAmount,
            type: data.type || 'expense',
            category: data.category || 'cat_outros',
            subCategory: data.subCategory,
            cardId: data.cardId,
            date: instDate,
            status: idx === 0 ? (data.status || 'paid') : 'pending',
            isInstallment: true,
            installmentGroupId: groupId,
            currentInstallment: instNum,
            totalInstallments: totalCount,
            originalTotalAmount: totalAmount,
            notes: data.notes,
            createdAt: new Date().toISOString(),
          };
          return ensureCreditCardInfo(record, categories, creditCards);
        });

        updatedList = [...newInstallmentRecords, ...updatedList];
        itemsToSave = newInstallmentRecords;
        showToast(`${totalCount} parcelas geradas com sucesso!`);
      } else {
        // Single regular or recurring transaction
        let newRecord: Transaction = {
          id: `trans_${Date.now()}`,
          description: data.description || '',
          amount: data.amount || 0,
          type: data.type || 'expense',
          category: data.category || 'cat_outros',
          subCategory: data.subCategory,
          cardId: data.cardId,
          date: data.date || new Date().toISOString().substring(0, 10),
          status: data.status || 'paid',
          isRecurring: data.isRecurring || false,
          isGoalContribution: Boolean(data.isGoalContribution),
          notes: data.notes,
          createdAt: new Date().toISOString(),
        };
        newRecord = ensureCreditCardInfo(newRecord, categories, creditCards);

        updatedList = [newRecord, ...updatedList];
        itemsToSave.push(newRecord);
        showToast('Novo lançamento cadastrado com sucesso!');
      }
    }

    setTransactions(updatedList);
    saveTransactions(updatedList);

    if (user) {
      for (const item of itemsToSave) {
        await saveTransactionFirestore(user.uid, item);
      }
    }

    setEditingTransaction(null);
  };

  // Credit card CRUD handlers
  const handleSaveCreditCard = async (cardData: Omit<CreditCard, 'id' | 'createdAt'> & { id?: string }) => {
    let updatedCards = [...creditCards];
    let savedCard: CreditCard;

    if (cardData.id) {
      updatedCards = updatedCards.map((c) => {
        if (c.id === cardData.id) {
          savedCard = { ...c, ...cardData };
          return savedCard;
        }
        return c;
      });
      showToast('Cartão de crédito atualizado com sucesso!');
    } else {
      savedCard = {
        ...cardData,
        id: `card_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        createdAt: new Date().toISOString()
      };
      updatedCards.push(savedCard);
      showToast('Novo cartão de crédito cadastrado!');
    }

    setCreditCards(updatedCards);
    saveCreditCards(updatedCards);

    if (user) {
      await saveCreditCardFirestore(user.uid, savedCard!);
    }
  };

  const handleDeleteCreditCard = async (cardId: string) => {
    const updatedCards = creditCards.filter((c) => c.id !== cardId);
    setCreditCards(updatedCards);
    saveCreditCards(updatedCards);

    if (user) {
      await deleteCreditCardFirestore(user.uid, cardId);
    }
    showToast('Cartão de crédito removido.');
  };

  // Bulk pay all items in an invoice
  const handlePayWholeInvoice = async (transactionIds: string[], invoiceMonthKey?: string, cardId?: string) => {
    if (!transactionIds || transactionIds.length === 0) return;

    const nowIso = new Date().toISOString();
    const itemsToUpdate: Transaction[] = [];

    const updated = transactions.map((t) => {
      if (transactionIds.includes(t.id)) {
        const item = {
          ...t,
          status: 'paid' as PaymentStatus,
          paidAt: nowIso
        };
        itemsToUpdate.push(item);
        return item;
      }
      return t;
    });

    setTransactions(updated);
    saveTransactions(updated);

    if (user) {
      for (const item of itemsToUpdate) {
        await saveTransactionFirestore(user.uid, item);
      }
    }

    showToast('Fatura quitada! O valor foi debitado do Saldo Acumulado e o limite do cartão foi restabelecido.');
  };

  // Toggle Payment Status (Paid vs Pending)
  const handleToggleStatus = async (transactionId: string) => {
    let targetItem: Transaction | null = null;
    const updated = transactions.map((t) => {
      if (t.id === transactionId) {
        const nextStatus: PaymentStatus = t.status === 'paid' ? 'pending' : 'paid';
        targetItem = { ...t, status: nextStatus };
        return targetItem;
      }
      return t;
    });

    setTransactions(updated);
    saveTransactions(updated);

    if (user && targetItem) {
      await saveTransactionFirestore(user.uid, targetItem);
    }

    showToast('Status do pagamento atualizado!');
  };

  // Handle Delete Confirmation
  const handleConfirmDelete = async (deleteScope: 'single' | 'all_installments') => {
    if (!deletingTransaction) return;

    let updated: Transaction[];
    let idsToDelete: string[] = [];

    if (deleteScope === 'all_installments' && deletingTransaction.installmentGroupId) {
      const itemsToDelete = transactions.filter((t) => t.installmentGroupId === deletingTransaction.installmentGroupId);
      idsToDelete = itemsToDelete.map((t) => t.id);
      updated = transactions.filter((t) => t.installmentGroupId !== deletingTransaction.installmentGroupId);
      showToast('Todas as parcelas da compra foram removidas.');
    } else {
      idsToDelete.push(deletingTransaction.id);
      updated = transactions.filter((t) => t.id !== deletingTransaction.id);
      showToast('Lançamento removido.');
    }

    setTransactions(updated);
    saveTransactions(updated);

    if (user) {
      for (const id of idsToDelete) {
        await deleteTransactionFirestore(user.uid, id);
      }
    }

    setIsConfirmModalOpen(false);
    setDeletingTransaction(null);
  };

  // Reset demo data
  const handleResetData = () => {
    const freshData = resetToSampleData();
    setTransactions(freshData);
    showToast('Dados de exemplo restaurados!');
  };

  // Save or edit category
  const handleSaveCategory = async (catData: Category) => {
    const existingIndex = categories.findIndex((c) => c.id === catData.id);
    let updated: Category[];
    if (existingIndex >= 0) {
      updated = categories.map((c) => (c.id === catData.id ? catData : c));
      showToast(`Categoria "${catData.name}" atualizada!`);
    } else {
      updated = [...categories, catData];
      showToast(`Categoria "${catData.name}" criada!`);
    }
    setCategories(updated);
    saveCategories(updated);
    if (user) {
      await saveCategoryFirestore(user.uid, catData);
    }
  };

  // Delete category
  const handleDeleteCategory = async (catId: string) => {
    const updated = categories.filter((c) => c.id !== catId);
    setCategories(updated);
    saveCategories(updated);
    if (user) {
      await deleteCategoryFirestore(user.uid, catId);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 p-0.5 animate-pulse shadow-xl shadow-indigo-500/20">
            <div className="w-full h-full bg-[#09090b] rounded-[22px] flex items-center justify-center">
              <Wallet className="w-8 h-8 text-indigo-400" />
            </div>
          </div>
        </div>
        <p className="mt-4 text-xs font-semibold text-slate-400 animate-pulse">Carregando FlowFinance...</p>
      </div>
    );
  }

  if (!user && !isGuestMode) {
    return (
      <LoginScreen
        onSignInGoogle={handleGoogleSignIn}
        onContinueAsGuest={() => {
          localStorage.setItem('flowfinance_guest_mode', 'true');
          setIsGuestMode(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors pb-24 lg:pb-12">
      {/* Toast Banner Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 p-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-bold border border-slate-700 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Desktop Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        currentMonthKey={currentMonthKey}
        onMonthChange={setCurrentMonthKey}
        customDateRange={customDateRange}
        onSelectDateRange={setCustomDateRange}
        pendingCount={pendingBillsCount}
        onOpenNewTransaction={() => {
          setEditingTransaction(null);
          setIsTransactionModalOpen(true);
        }}
        onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
        user={user}
        onSignInGoogle={handleGoogleSignIn}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenPwaModal={() => setIsPwaModalOpen(true)}
        notifications={notifications}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        showValues={showValues}
        onToggleShowValues={handleToggleShowValues}
      />

      {/* Main App Header */}
      <Header
        currentMonthKey={currentMonthKey}
        onMonthChange={setCurrentMonthKey}
        customDateRange={customDateRange}
        onSelectDateRange={setCustomDateRange}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        notifications={notifications}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenNewTransaction={() => {
          setEditingTransaction(null);
          setIsTransactionModalOpen(true);
        }}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setFilters((f) => ({ ...f, searchQuery: q }));
          if (q && activeTab !== 'transactions') {
            setActiveTab('transactions');
          }
        }}
        onOpenPwaModal={() => setIsPwaModalOpen(true)}
        user={user}
        onSignInGoogle={handleGoogleSignIn}
        onLogout={handleLogout}
        showValues={showValues}
        onToggleShowValues={handleToggleShowValues}
      />

      {/* Main View Container (Padded for Desktop Sidebar) */}
      <main className="lg:pl-64 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            summary={monthSummary}
            currentMonthKey={currentMonthKey}
            transactions={monthTransactions}
            categories={categories}
            allTransactions={transactions}
            savingsGoal={currentSavingsGoal}
            onOpenSavingsGoalModal={() => setIsSavingsGoalModalOpen(true)}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsGoalContributionModal(false);
              setIsTransactionModalOpen(true);
            }}
            onOpenNewGoalContribution={() => {
              setEditingTransaction(null);
              setIsGoalContributionModal(true);
              setIsTransactionModalOpen(true);
            }}
            onToggleStatus={handleToggleStatus}
            onViewAllTransactions={() => setActiveTab('transactions')}
            onNavigateToPending={() => setActiveTab('pending')}
            showValues={showValues}
            onToggleShowValues={handleToggleShowValues}
          />
        )}

        {activeTab === 'pending' && (
          <PendingExpenses
            transactions={monthTransactions}
            allTransactions={transactions}
            categories={categories}
            creditCards={creditCards}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsTransactionModalOpen(true);
            }}
            onEditTransaction={(t) => {
              setEditingTransaction(t);
              setIsTransactionModalOpen(true);
            }}
            onDeleteTransaction={(t) => {
              setDeletingTransaction(t);
              setIsConfirmModalOpen(true);
            }}
            onToggleStatus={handleToggleStatus}
            onPayWholeInvoice={handlePayWholeInvoice}
            customDateRange={customDateRange}
            currentMonthKey={currentMonthKey}
            showValues={showValues}
          />
        )}


        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            categories={categories}
            filters={filters}
            onFilterChange={setFilters}
            onEditTransaction={(t) => {
              setEditingTransaction(t);
              setIsTransactionModalOpen(true);
            }}
            onDeleteTransaction={(t) => {
              setDeletingTransaction(t);
              setIsConfirmModalOpen(true);
            }}
            onToggleStatus={handleToggleStatus}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsTransactionModalOpen(true);
            }}
            showValues={showValues}
          />
        )}

        {activeTab === 'invoices' && (
          <CreditCardInvoices
            transactions={transactions}
            categories={categories}
            creditCards={creditCards}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsTransactionModalOpen(true);
            }}
            onEditTransaction={(t) => {
              setEditingTransaction(t);
              setIsTransactionModalOpen(true);
            }}
            onDeleteTransaction={(t) => {
              setDeletingTransaction(t);
              setIsConfirmModalOpen(true);
            }}
            onToggleStatus={handleToggleStatus}
            onPayWholeInvoice={handlePayWholeInvoice}
            onOpenCardModal={(card) => {
              setEditingCreditCard(card || null);
              setIsCreditCardModalOpen(true);
            }}
            showValues={showValues}
          />
        )}

        {activeTab === 'recurring' && (
          <RecurringExpenses
            transactions={monthTransactions}
            categories={categories}
            onOpenNewTransaction={() => {
              setEditingTransaction(null);
              setIsTransactionModalOpen(true);
            }}
            onEditTransaction={(t) => {
              setEditingTransaction(t);
              setIsTransactionModalOpen(true);
            }}
            onDeleteTransaction={(t) => {
              setDeletingTransaction(t);
              setIsConfirmModalOpen(true);
            }}
            onToggleStatus={handleToggleStatus}
            showValues={showValues}
          />
        )}

        {activeTab === 'reports' && (
          <Reports
            currentMonthKey={currentMonthKey}
            summary={monthSummary}
            transactions={monthTransactions}
            categories={categories}
            showValues={showValues}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar with Central (+) FAB */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingCount={pendingBillsCount}
        onOpenNewTransaction={() => {
          setEditingTransaction(null);
          setIsTransactionModalOpen(true);
        }}
        onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
      />

      {/* Footer */}
      <footer className="lg:pl-64 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between gap-4 text-xs text-slate-500">
        <p>© 2026 FlowFinance • Controle Financeiro Inteligente</p>
      </footer>

      {/* Modals & Dialogs */}
      <TransactionModal
        isOpen={isTransactionModalOpen}
        onClose={() => {
          setIsTransactionModalOpen(false);
          setIsGoalContributionModal(false);
        }}
        onSave={handleSaveTransaction}
        categories={categories}
        creditCards={creditCards}
        allTransactions={transactions}
        editingTransaction={editingTransaction}
        onManageCategories={() => setIsCategoryManagerOpen(true)}
        initialIsGoalContribution={isGoalContributionModal}
      />

      <CreditCardModal
        isOpen={isCreditCardModalOpen}
        onClose={() => {
          setIsCreditCardModalOpen(false);
          setEditingCreditCard(null);
        }}
        card={editingCreditCard}
        onSaveCard={handleSaveCreditCard}
        onDeleteCard={handleDeleteCreditCard}
      />

      <NotificationCenter
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAsPaid={handleToggleStatus}
        onMarkAllAsRead={handleClearAllNotifications}
        onDismissNotification={handleDismissNotification}
        showValues={showValues}
      />

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        transaction={deletingTransaction}
        onConfirmDelete={handleConfirmDelete}
      />

      <CategoryManager
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        categories={categories}
        onSaveCategory={handleSaveCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      <SavingsGoalModal
        isOpen={isSavingsGoalModalOpen}
        onClose={() => setIsSavingsGoalModalOpen(false)}
        currentMonthKey={currentMonthKey}
        currentGoal={currentSavingsGoal}
        onSaveGoal={handleSaveSavingsGoal}
      />

      <PwaInstallModal
        isOpen={isPwaModalOpen}
        onClose={() => setIsPwaModalOpen(false)}
        deferredPrompt={deferredPrompt}
        isIOS={isIOS}
        isStandalone={isStandalone}
        onInstallSuccess={() => {
          setToastMessage('Aplicativo pronto para uso na tela inicial!');
          setTimeout(() => setToastMessage(null), 3000);
        }}
      />
    </div>
  );
}

