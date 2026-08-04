export type TransactionType = 'income' | 'expense';

export type PaymentStatus = 'paid' | 'pending';

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon identifier
  color: string; // Tailwind color class or hex
  type: TransactionType | 'both';
}

export interface Transaction {
  id: string;
  description: string;
  amount: number; // In currency units (e.g., 150.50)
  type: TransactionType;
  category: string; // Category ID or Name
  date: string; // YYYY-MM-DD
  status: PaymentStatus;
  isRecurring?: boolean; // Monthly fixed expense/income
  
  // Installment metadata
  isInstallment?: boolean;
  installmentGroupId?: string; // Unique ID shared across parcelas of the same purchase
  currentInstallment?: number; // e.g. 1
  totalInstallments?: number; // e.g. 12
  originalTotalAmount?: number; // e.g. 1200
  
  notes?: string;
  createdAt: string;
}

export interface MonthSummary {
  monthKey: string; // YYYY-MM
  totalIncome: number;
  totalExpenses: number;
  netBalance: number; // Current month income - current month expenses
  previousBalance: number; // Accumulated balance from all prior months
  accumulatedBalance: number; // previousBalance + netBalance
  paidExpenses: number;
  pendingExpenses: number;
  paidIncome: number;
  pendingIncome: number;
  recurringExpensesTotal: number;
}

export interface CategoryExpenseSummary {
  category: string;
  categoryName: string;
  color: string;
  icon: string;
  amount: number;
  percentage: number;
}

export interface NotificationItem {
  id: string;
  transactionId: string;
  title: string;
  description: string;
  dueDate: string;
  amount: number;
  type: 'due_soon' | 'overdue' | 'reminder';
  daysLeft: number;
  read: boolean;
}

export interface FilterOptions {
  monthKey: string; // YYYY-MM
  searchQuery: string;
  category: string; // 'all' or specific category ID
  type: 'all' | 'income' | 'expense';
  status: 'all' | 'paid' | 'pending';
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
}

export type ActiveTab = 'dashboard' | 'transactions' | 'recurring' | 'reports';

export interface SavingsGoal {
  monthKey: string;
  title: string;
  targetAmount: number;
}
