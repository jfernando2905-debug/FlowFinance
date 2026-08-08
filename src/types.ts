export type TransactionType = 'income' | 'expense';

export type PaymentStatus = 'paid' | 'pending';

export interface CreditCard {
  id: string;
  name: string;          // e.g. "Cartão Nubank Roxo"
  bank: string;          // e.g. "Nubank", "Itaú", "Inter", "Bradesco", "XP"
  brand: 'mastercard' | 'visa' | 'elo' | 'amex' | 'hipercard' | 'other';
  color: string;         // hex code or CSS color string
  totalLimit: number;    // Total card limit e.g. 5000
  closingDay: number;    // e.g. 26
  dueDay?: number;       // Custom due day or 0 for 1st business day
  paymentAccount?: string; // Account used to pay invoice (e.g. "Conta Corrente", "Carteira")
  createdAt: string;
}

export interface CreditCardInvoiceInfo {
  cardId?: string;
  invoiceMonthKey: string; // YYYY-MM
  closingDate: string;     // YYYY-MM-26
  dueDate: string;         // YYYY-MM-DD
}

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
  subCategory?: string; // Subcategory or specific destination (e.g. "Anúncios / Google Ads", "iFood", "Supermercado")
  date: string; // YYYY-MM-DD
  status: PaymentStatus;
  isRecurring?: boolean; // Monthly fixed expense/income
  isGoalContribution?: boolean; // Tagged as contribution to savings goal / reserve
  
  // Credit Card association
  cardId?: string; // Associated Credit Card ID
  paidAt?: string; // Date ISO when paid (if status === 'paid')
  paymentAccount?: string; // Account used when paying
  
  // Installment metadata
  isInstallment?: boolean;
  installmentGroupId?: string; // Unique ID shared across parcelas of the same purchase
  currentInstallment?: number; // e.g. 1
  totalInstallments?: number; // e.g. 12
  originalTotalAmount?: number; // e.g. 1200
  
  // Credit Card Invoice details
  creditCardInfo?: CreditCardInvoiceInfo;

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

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export type ActiveTab = 'dashboard' | 'transactions' | 'invoices' | 'pending' | 'recurring' | 'reports';

export interface SavingsGoal {
  monthKey: string;
  title: string;
  targetAmount: number;
}
