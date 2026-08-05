import { Category, Transaction, SavingsGoal, CreditCard } from '../types';
import { generateInstallmentDates, getCurrentMonthKey } from './formatters';

const STORAGE_KEY_TRANSACTIONS = 'finanza_transactions_v2';
const STORAGE_KEY_CATEGORIES = 'finanza_categories_v2';
const STORAGE_KEY_THEME = 'finanza_theme_v2';
const STORAGE_KEY_GOALS = 'flowfinance_savings_goals_v1';
const STORAGE_KEY_CARDS = 'flowfinance_credit_cards_v1';

export const DEFAULT_CREDIT_CARDS: CreditCard[] = [
  {
    id: 'card_default_1',
    name: 'Cartão Principal',
    bank: 'Nubank',
    brand: 'mastercard',
    color: '#820ad1',
    totalLimit: 5000,
    closingDay: 26,
    dueDay: 0, // 1º dia útil
    paymentAccount: 'Conta Corrente',
    createdAt: new Date().toISOString()
  }
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_cartao', name: 'Cartão de Crédito', icon: 'CreditCard', color: '#6366f1', type: 'expense' },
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
  { id: 'cat_reserva', name: 'Reserva & Aporte Meta', icon: 'Target', color: '#10b981', type: 'both' },
  { id: 'cat_outros', name: 'Outros', icon: 'MoreHorizontal', color: '#64748b', type: 'both' },
];

/**
 * Empty dataset default
 */
export function generateInitialSampleData(): Transaction[] {
  return [];
}

/**
 * Load transactions from LocalStorage
 */
export function getStoredTransactions(): Transaction[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    if (!data) {
      saveTransactions([]);
      return [];
    }
    const parsed: Transaction[] = JSON.parse(data);
    // Filter out any leftover sample/mock/demo transactions
    const cleanTransactions = parsed.filter(
      (t) => t.id && !t.id.startsWith('sample_') && !t.id.startsWith('demo_') && !t.id.startsWith('mock_')
    );
    if (cleanTransactions.length !== parsed.length) {
      saveTransactions(cleanTransactions);
    }
    return cleanTransactions;
  } catch (error) {
    console.error('Failed to load transactions from localStorage', error);
    return [];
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
    const categories: Category[] = JSON.parse(data);
    // Ensure cat_cartao exists
    const hasCardCat = categories.some(
      (c) => c.id === 'cat_cartao' || c.name.toLowerCase().includes('cartão') || c.name.toLowerCase().includes('cartao')
    );
    if (!hasCardCat) {
      categories.unshift({ id: 'cat_cartao', name: 'Cartão de Crédito', icon: 'CreditCard', color: '#6366f1', type: 'expense' });
      saveCategories(categories);
    }
    return categories;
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
 * Clear all transactions data
 */
export function clearAllTransactions(): Transaction[] {
  saveTransactions([]);
  return [];
}
export function resetToSampleData(): Transaction[] {
  saveTransactions([]);
  return [];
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

/**
 * Get stored Credit Cards or default initial card
 */
export function getStoredCreditCards(): CreditCard[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY_CARDS);
    if (!data) {
      saveCreditCards(DEFAULT_CREDIT_CARDS);
      return DEFAULT_CREDIT_CARDS;
    }
    const cards: CreditCard[] = JSON.parse(data);
    if (!Array.isArray(cards) || cards.length === 0) {
      saveCreditCards(DEFAULT_CREDIT_CARDS);
      return DEFAULT_CREDIT_CARDS;
    }
    return cards;
  } catch (error) {
    return DEFAULT_CREDIT_CARDS;
  }
}

/**
 * Save Credit Cards to LocalStorage
 */
export function saveCreditCards(cards: CreditCard[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
  } catch (error) {
    console.error('Failed to save credit cards to localStorage', error);
  }
}

