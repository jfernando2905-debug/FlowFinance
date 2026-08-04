import { Category, Transaction, SavingsGoal } from '../types';
import { generateInstallmentDates, getCurrentMonthKey } from './formatters';

const STORAGE_KEY_TRANSACTIONS = 'finanza_transactions_v2';
const STORAGE_KEY_CATEGORIES = 'finanza_categories_v2';
const STORAGE_KEY_THEME = 'finanza_theme_v2';
const STORAGE_KEY_GOALS = 'flowfinance_savings_goals_v1';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_moradia', name: 'Moradia & Aluguel', icon: 'Home', color: '#3b82f6', type: 'expense' },
  { id: 'cat_alimentacao', name: 'Alimentação & Mercado', icon: 'Utensils', color: '#f59e0b', type: 'expense' },
  { id: 'cat_transporte', name: 'Transporte & Combustível', icon: 'Car', color: '#8b5cf6', type: 'expense' },
  { id: 'cat_lazer', name: 'Lazer & Viagens', icon: 'Smile', color: '#ec4899', type: 'expense' },
  { id: 'cat_saude', name: 'Saúde & Farmácia', icon: 'HeartPulse', color: '#ef4444', type: 'expense' },
  { id: 'cat_educacao', name: 'Educação & Cursos', icon: 'GraduationCap', color: '#06b6d4', type: 'expense' },
  { id: 'cat_assinaturas', name: 'Serviços & Assinaturas', icon: 'Tv', color: '#a855f7', type: 'expense' },
  { id: 'cat_compras', name: 'Eletro & Compras', icon: 'ShoppingBag', color: '#10b981', type: 'expense' },
  { id: 'cat_salario', name: 'Salário & Pro-labore', icon: 'Wallet', color: '#10b981', type: 'income' },
  { id: 'cat_freelance', name: 'Freelance & Vendas', icon: 'Briefcase', color: '#3b82f6', type: 'income' },
  { id: 'cat_investimentos', name: 'Rendimentos & Inv.', icon: 'TrendingUp', color: '#84cc16', type: 'income' },
  { id: 'cat_outros', name: 'Outros', icon: 'MoreHorizontal', color: '#64748b', type: 'both' },
];

/**
 * Generate initial sample dataset for realistic financial demo
 */
export function generateInitialSampleData(): Transaction[] {
  const currentMonthKey = getCurrentMonthKey();
  const [yearStr, monthStr] = currentMonthKey.split('-');
  const currYear = parseInt(yearStr, 10);
  const currMonth = parseInt(monthStr, 10);

  const formatStrDate = (y: number, m: number, d: number) => {
    const mPadded = String(m).padStart(2, '0');
    const dPadded = String(d).padStart(2, '0');
    return `${y}-${mPadded}-${dPadded}`;
  };

  const sampleList: Transaction[] = [];

  // Generate for 3 consecutive months (last month, current month, next month)
  [-1, 0, 1].forEach((monthOffset) => {
    let targetMonth = currMonth + monthOffset;
    let targetYear = currYear;
    if (targetMonth <= 0) {
      targetMonth += 12;
      targetYear -= 1;
    } else if (targetMonth > 12) {
      targetMonth -= 12;
      targetYear += 1;
    }

    const isPast = monthOffset < 0;
    const isCurrent = monthOffset === 0;

    // Income - Salary
    sampleList.push({
      id: `sample_sal_${targetYear}_${targetMonth}`,
      description: 'Salário Mensal',
      amount: 7200.00,
      type: 'income',
      category: 'cat_salario',
      date: formatStrDate(targetYear, targetMonth, 5),
      status: isPast || (isCurrent && new Date().getDate() >= 5) ? 'paid' : 'pending',
      isRecurring: true,
      createdAt: new Date().toISOString(),
    });

    // Income - Freelance
    sampleList.push({
      id: `sample_free_${targetYear}_${targetMonth}`,
      description: 'Projeto UI/UX Freelance',
      amount: 1850.00,
      type: 'income',
      category: 'cat_freelance',
      date: formatStrDate(targetYear, targetMonth, 18),
      status: isPast ? 'paid' : 'pending',
      isRecurring: false,
      createdAt: new Date().toISOString(),
    });

    // Fixed Expense - Aluguel
    sampleList.push({
      id: `sample_aluguel_${targetYear}_${targetMonth}`,
      description: 'Aluguel + Condomínio',
      amount: 2350.00,
      type: 'expense',
      category: 'cat_moradia',
      date: formatStrDate(targetYear, targetMonth, 10),
      status: isPast || (isCurrent && new Date().getDate() >= 10) ? 'paid' : 'pending',
      isRecurring: true,
      createdAt: new Date().toISOString(),
    });

    // Fixed Expense - Internet Fibra
    sampleList.push({
      id: `sample_internet_${targetYear}_${targetMonth}`,
      description: 'Internet Fibra 600MB',
      amount: 129.90,
      type: 'expense',
      category: 'cat_assinaturas',
      date: formatStrDate(targetYear, targetMonth, 15),
      status: isPast || (isCurrent && new Date().getDate() >= 15) ? 'paid' : 'pending',
      isRecurring: true,
      createdAt: new Date().toISOString(),
    });

    // Fixed Expense - Streaming
    sampleList.push({
      id: `sample_streaming_${targetYear}_${targetMonth}`,
      description: 'Combo Streaming & Música',
      amount: 64.90,
      type: 'expense',
      category: 'cat_assinaturas',
      date: formatStrDate(targetYear, targetMonth, 22),
      status: isPast ? 'paid' : 'pending',
      isRecurring: true,
      createdAt: new Date().toISOString(),
    });

    // Variable Expense - Mercado
    sampleList.push({
      id: `sample_mercado_${targetYear}_${targetMonth}_1`,
      description: 'Supermercado da Semana',
      amount: 480.35,
      type: 'expense',
      category: 'cat_alimentacao',
      date: formatStrDate(targetYear, targetMonth, 8),
      status: 'paid',
      isRecurring: false,
      createdAt: new Date().toISOString(),
    });

    if (isCurrent || isPast) {
      sampleList.push({
        id: `sample_mercado_${targetYear}_${targetMonth}_2`,
        description: 'Feira e Hortifruti',
        amount: 215.80,
        type: 'expense',
        category: 'cat_alimentacao',
        date: formatStrDate(targetYear, targetMonth, 19),
        status: isPast || (isCurrent && new Date().getDate() >= 19) ? 'paid' : 'pending',
        isRecurring: false,
        createdAt: new Date().toISOString(),
      });

      // Variable Expense - Combustível
      sampleList.push({
        id: `sample_posto_${targetYear}_${targetMonth}`,
        description: 'Posto Shell - Gasolina Aditivada',
        amount: 240.00,
        type: 'expense',
        category: 'cat_transporte',
        date: formatStrDate(targetYear, targetMonth, 12),
        status: 'paid',
        isRecurring: false,
        createdAt: new Date().toISOString(),
      });
    }
  });

  // Installment 1: Notebook Macbook - 6x of R$ 650.00 (Started 2 months ago)
  const notebookGroupId = 'inst_group_notebook_101';
  let startMonthNotebook = currMonth - 2;
  let startYearNotebook = currYear;
  if (startMonthNotebook <= 0) {
    startMonthNotebook += 12;
    startYearNotebook -= 1;
  }
  const startDateNotebook = formatStrDate(startYearNotebook, startMonthNotebook, 14);
  const notebookDates = generateInstallmentDates(startDateNotebook, 6);

  notebookDates.forEach((instDate, idx) => {
    const instNumber = idx + 1;
    const isPastInst = new Date(instDate) < new Date();
    sampleList.push({
      id: `sample_inst_nb_${instNumber}`,
      description: `Notebook Dell Ultra (Parc. ${instNumber}/6)`,
      amount: 650.00,
      type: 'expense',
      category: 'cat_compras',
      date: instDate,
      status: isPastInst ? 'paid' : 'pending',
      isInstallment: true,
      installmentGroupId: notebookGroupId,
      currentInstallment: instNumber,
      totalInstallments: 6,
      originalTotalAmount: 3900.00,
      createdAt: new Date().toISOString(),
    });
  });

  // Installment 2: Pneus Carro - 4x of R$ 380.00 (Started 1 month ago)
  const pneusGroupId = 'inst_group_pneus_202';
  let startMonthPneus = currMonth - 1;
  let startYearPneus = currYear;
  if (startMonthPneus <= 0) {
    startMonthPneus += 12;
    startYearPneus -= 1;
  }
  const startDatePneus = formatStrDate(startYearPneus, startMonthPneus, 20);
  const pneusDates = generateInstallmentDates(startDatePneus, 4);

  pneusDates.forEach((instDate, idx) => {
    const instNumber = idx + 1;
    const isPastInst = new Date(instDate) < new Date();
    sampleList.push({
      id: `sample_inst_pneus_${instNumber}`,
      description: `Jogo de Pneus Pirelli (Parc. ${instNumber}/4)`,
      amount: 380.00,
      type: 'expense',
      category: 'cat_transporte',
      date: instDate,
      status: isPastInst ? 'paid' : 'pending',
      isInstallment: true,
      installmentGroupId: pneusGroupId,
      currentInstallment: instNumber,
      totalInstallments: 4,
      originalTotalAmount: 1520.00,
      createdAt: new Date().toISOString(),
    });
  });

  return sampleList;
}

/**
 * Load transactions from LocalStorage or seed with sample data
 */
export function getStoredTransactions(): Transaction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    if (!data) {
      const initial = generateInitialSampleData();
      saveTransactions(initial);
      return initial;
    }
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load transactions from localStorage', error);
    return generateInitialSampleData();
  }
}

/**
 * Save transactions to LocalStorage
 */
export function saveTransactions(transactions: Transaction[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
  } catch (error) {
    console.error('Failed to save transactions to localStorage', error);
  }
}

/**
 * Get stored categories or defaults
 */
export function getStoredCategories(): Category[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (!data) {
      saveCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(data);
  } catch (error) {
    return DEFAULT_CATEGORIES;
  }
}

/**
 * Save categories to LocalStorage
 */
export function saveCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  } catch (error) {
    console.error('Failed to save categories', error);
  }
}

/**
 * Reset to initial sample data
 */
export function resetToSampleData(): Transaction[] {
  const initial = generateInitialSampleData();
  saveTransactions(initial);
  saveCategories(DEFAULT_CATEGORIES);
  return initial;
}

/**
 * Get stored savings goals (mapping of monthKey -> SavingsGoal object, plus default)
 */
export function getStoredSavingsGoals(): Record<string, SavingsGoal> {
  try {
    const data = localStorage.getItem(STORAGE_KEY_GOALS);
    if (!data) {
      const initialGoals: Record<string, SavingsGoal> = {
        default: {
          monthKey: 'default',
          title: 'Meta de Economia Mensal',
          targetAmount: 2000
        }
      };
      localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(initialGoals));
      return initialGoals;
    }
    const parsed = JSON.parse(data);
    const normalized: Record<string, SavingsGoal> = {};
    Object.keys(parsed).forEach((key) => {
      const item = parsed[key];
      if (typeof item === 'number') {
        normalized[key] = {
          monthKey: key,
          title: 'Meta de Economia Mensal',
          targetAmount: item
        };
      } else if (item && typeof item === 'object') {
        normalized[key] = {
          monthKey: key,
          title: item.title || 'Meta de Economia Mensal',
          targetAmount: typeof item.targetAmount === 'number' ? item.targetAmount : (item.amount || 2000)
        };
      }
    });
    return normalized;
  } catch (error) {
    return {
      default: {
        monthKey: 'default',
        title: 'Meta de Economia Mensal',
        targetAmount: 2000
      }
    };
  }
}

/**
 * Save target savings goal (title and amount) for a specific month or default
 */
export function saveSavingsGoal(
  monthKey: string,
  goal: { title: string; targetAmount: number }
): Record<string, SavingsGoal> {
  try {
    const existing = getStoredSavingsGoals();
    const updated = {
      ...existing,
      [monthKey]: {
        monthKey,
        title: goal.title.trim() || 'Meta de Economia Mensal',
        targetAmount: goal.targetAmount
      }
    };
    localStorage.setItem(STORAGE_KEY_GOALS, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Failed to save savings goal', error);
    return getStoredSavingsGoals();
  }
}

