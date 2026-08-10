import { Category, Transaction, CreditCardInvoiceInfo, CreditCard } from '../types';
import { formatDateBR, formatDateISO, getCurrentMonthKey } from './formatters';

/**
 * List of fixed Brazilian national holidays (MM-DD)
 */
const BRAZILIAN_HOLIDAYS_MM_DD = [
  '01-01', // Confraternização Universal / Ano Novo
  '04-21', // Tiradentes
  '05-01', // Dia do Trabalho
  '09-07', // Independência do Brasil
  '10-12', // Nossa Senhora Aparecida
  '11-02', // Finados
  '11-15', // Proclamação da República
  '11-20', // Dia da Consciência Negra
  '12-25', // Natal
];

/**
 * Check if a date string YYYY-MM-DD is a Brazilian national holiday
 */
export function isBrazilianNationalHoliday(dateISO: string): boolean {
  if (!dateISO || dateISO.length < 10) return false;
  const monthDay = dateISO.substring(5, 10); // MM-DD
  return BRAZILIAN_HOLIDAYS_MM_DD.includes(monthDay);
}

/**
 * Calculate the first business day (primeiro dia útil) of a given month and year.
 * If the 1st falls on Saturday (6), Sunday (0) or National Holiday, shifts to the next business day.
 */
export function calculateFirstBusinessDay(year: number, month: number): string {
  let day = 1;
  while (day <= 31) {
    const testDate = new Date(year, month - 1, day);
    const dayOfWeek = testDate.getDay(); // 0 = Sun, 6 = Sat
    const dateISO = formatDateISO(testDate);

    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = isBrazilianNationalHoliday(dateISO);

    if (!isWeekend && !isHoliday) {
      return dateISO;
    }
    day++;
  }

  // Fallback safety
  const fallback = new Date(year, month - 1, 1);
  return formatDateISO(fallback);
}

/**
 * Calculates credit card invoice closing date and due date automatically based on purchase date and card settings.
 */
export function calculateCreditCardInvoiceDetails(
  purchaseDateISO: string,
  closingDay: number = 26,
  customDueDay: number = 0,
  cardId?: string
): CreditCardInvoiceInfo {
  if (!purchaseDateISO) {
    const today = new Date();
    purchaseDateISO = formatDateISO(today);
  }

  const parts = purchaseDateISO.split('-');
  const year = parseInt(parts[0], 10) || new Date().getFullYear();
  const month = parseInt(parts[1], 10) || (new Date().getMonth() + 1);
  const day = parseInt(parts[2], 10) || new Date().getDate();

  const effectiveClosingDay = Math.min(Math.max(closingDay, 1), 28);

  let invoiceYear: number;
  let invoiceMonth: number;

  if (day <= effectiveClosingDay) {
    invoiceYear = year;
    invoiceMonth = month;
  } else {
    // After closing day -> belongs to next month's invoice
    if (month === 12) {
      invoiceYear = year + 1;
      invoiceMonth = 1;
    } else {
      invoiceYear = year;
      invoiceMonth = month + 1;
    }
  }

  const invoiceMonthStr = String(invoiceMonth).padStart(2, '0');
  const invoiceMonthKey = `${invoiceYear}-${invoiceMonthStr}`;
  const closingDate = `${invoiceYear}-${invoiceMonthStr}-${String(effectiveClosingDay).padStart(2, '0')}`;

  // Calculate Due Date
  let dueYear: number;
  let dueMonth: number;

  if (invoiceMonth === 12) {
    dueYear = invoiceYear + 1;
    dueMonth = 1;
  } else {
    dueYear = invoiceYear;
    dueMonth = invoiceMonth + 1;
  }

  let dueDate: string;
  if (customDueDay && customDueDay > 0) {
    const dStr = String(Math.min(customDueDay, 28)).padStart(2, '0');
    const mStr = String(dueMonth).padStart(2, '0');
    dueDate = `${dueYear}-${mStr}-${dStr}`;
  } else {
    // Default: 1st business day of month following invoice closing month
    dueDate = calculateFirstBusinessDay(dueYear, dueMonth);
  }

  return {
    cardId,
    invoiceMonthKey,
    closingDate,
    dueDate,
  };
}

/**
 * Checks if a category corresponds to Credit Card
 */
export function isCreditCardCategory(categoryId: string, categories: Category[]): boolean {
  if (!categoryId) return false;
  if (categoryId === 'cat_cartao' || categoryId === 'cat_cartao_credito') return true;

  const found = categories.find((c) => c.id === categoryId || c.name === categoryId);
  const targetStr = (found ? found.name : categoryId).toLowerCase();

  return (
    targetStr.includes('cartão') ||
    targetStr.includes('cartao') ||
    targetStr.includes('crédito') ||
    targetStr.includes('credito')
  );
}

/**
 * Checks if a credit card transaction's calculated invoice closing date has already passed
 */
export function isCreditCardInvoiceClosed(
  transactionDateISO: string,
  closingDay: number = 26,
  dueDay: number = 0,
  todayISO: string = formatDateISO(new Date())
): boolean {
  const details = calculateCreditCardInvoiceDetails(transactionDateISO, closingDay, dueDay);
  return details.closingDate <= todayISO;
}

/**
 * Determines whether a transaction is genuinely overdue.
 * For credit cards: if the invoice is NOT closed yet (closingDate > today), it is NEVER overdue.
 * If closed, it is overdue only if invoice due date < today and status === 'pending'.
 * For regular expenses/income: overdue if date < today and status === 'pending'.
 */
export function isTransactionOverdue(
  transaction: Transaction,
  categories: Category[],
  creditCards: CreditCard[] = [],
  todayISO: string = formatDateISO(new Date())
): boolean {
  if (transaction.status === 'paid') return false;

  const isCard = isCreditCardCategory(transaction.category, categories) || Boolean(transaction.cardId);

  if (isCard) {
    const card = creditCards.find((c) => c.id === transaction.cardId);
    const closingDay = card?.closingDay || 26;
    const dueDay = card?.dueDay || 0;

    const details = transaction.creditCardInfo || calculateCreditCardInvoiceDetails(transaction.date, closingDay, dueDay, transaction.cardId);

    // If invoice hasn't closed yet, it CANNOT be overdue
    if (details.closingDate > todayISO) {
      return false;
    }

    // Invoice IS closed: overdue if today is past invoice due date
    return details.dueDate < todayISO;
  } else {
    // Non-credit card item: overdue if transaction date is before today
    return transaction.date < todayISO;
  }
}

/**
 * Ensures a transaction has valid creditCardInfo if it is a credit card expense
 * and automatically sets status to 'paid' if the invoice period is already closed.
 */
export function ensureCreditCardInfo(
  transaction: Transaction,
  categories: Category[],
  creditCardsOrCard?: CreditCard[] | CreditCard
): Transaction {
  if (transaction.type !== 'expense') {
    const cleaned = { ...transaction };
    delete cleaned.cardId;
    delete cleaned.creditCardInfo;
    return cleaned;
  }

  const isCardCat = isCreditCardCategory(transaction.category, categories);
  const cardIdToUse = transaction.cardId;

  let activeCard: CreditCard | undefined;
  if (creditCardsOrCard) {
    if (Array.isArray(creditCardsOrCard)) {
      activeCard = creditCardsOrCard.find((c) => c.id === cardIdToUse) || creditCardsOrCard[0];
    } else {
      activeCard = creditCardsOrCard;
    }
  }

  if (isCardCat || cardIdToUse) {
    const closingDay = activeCard?.closingDay || 26;
    const dueDay = activeCard?.dueDay || 0;
    const details = calculateCreditCardInvoiceDetails(transaction.date, closingDay, dueDay, cardIdToUse || activeCard?.id);

    // Rule: If transaction belongs to an invoice period that is already closed (closingDate <= today),
    // mark status as 'paid'
    const todayISO = formatDateISO(new Date());
    let finalStatus = transaction.status;
    if (details.closingDate <= todayISO) {
      finalStatus = 'paid';
    }

    return {
      ...transaction,
      status: finalStatus,
      cardId: cardIdToUse || activeCard?.id || transaction.cardId,
      creditCardInfo: details,
    };
  }

  // Not a credit card purchase - strip card metadata
  const cleaned = { ...transaction };
  delete cleaned.cardId;
  delete cleaned.creditCardInfo;
  return cleaned;
}

export interface CardLimitDetails {
  totalLimit: number;
  usedLimit: number;
  availableLimit: number;
  usedPercentage: number;
  pendingCount: number;
}

/**
 * Calculate card limit metrics for a specific card or all credit card transactions
 */
export function calculateCardLimits(
  card: CreditCard,
  transactions: Transaction[],
  categories: Category[],
  allCardsCount: number = 1
): CardLimitDetails {
  let usedLimit = 0;
  let pendingCount = 0;

  transactions.forEach((t) => {
    if (t.type !== 'expense') return;
    if (t.status !== 'pending') return; // Only pending transactions consume credit limit

    const matchesCard = t.cardId === card.id || (!t.cardId && allCardsCount === 1 && isCreditCardCategory(t.category, categories));

    if (matchesCard) {
      usedLimit += t.amount;
      pendingCount++;
    }
  });

  const totalLimit = card.totalLimit || 0;
  const availableLimit = Math.max(0, totalLimit - usedLimit);
  const usedPercentage = totalLimit > 0 ? Math.min(100, Math.round((usedLimit / totalLimit) * 100)) : 0;

  return {
    totalLimit,
    usedLimit,
    availableLimit,
    usedPercentage,
    pendingCount,
  };
}

export interface CreditCardInvoiceGroup {
  invoiceKey: string;
  cardId?: string;
  cardName: string;
  invoiceMonthKey: string; // YYYY-MM
  closingDate: string;     // YYYY-MM-26
  dueDate: string;         // YYYY-MM-DD
  isClosed: boolean;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  paidDate?: string;
  transactions: Transaction[];
}

/**
 * Group credit card transactions into invoices by competence / invoice month key for a specific card or overall
 */
export function groupTransactionsByInvoice(
  transactions: Transaction[],
  categories: Category[],
  cards: CreditCard[] = []
): CreditCardInvoiceGroup[] {
  const groupsMap = new Map<string, CreditCardInvoiceGroup>();
  const todayISO = formatDateISO(new Date());

  const cardMap = new Map<string, CreditCard>();
  cards.forEach((c) => cardMap.set(c.id, c));

  transactions.forEach((t) => {
    if (t.type !== 'expense') return;

    const isCardCat = isCreditCardCategory(t.category, categories);
    const tCardId = t.cardId || (t.creditCardInfo?.cardId);

    if (!isCardCat && !tCardId) return;

    // Determine card details
    const activeCard = tCardId ? cardMap.get(tCardId) : cards[0];
    const closingDay = activeCard?.closingDay || 26;
    const dueDay = activeCard?.dueDay || 0;
    const cardName = activeCard?.name || 'Cartão de Crédito';
    const cardIdToUse = activeCard?.id || tCardId || 'default_card';

    const info = t.creditCardInfo || calculateCreditCardInvoiceDetails(t.date, closingDay, dueDay, cardIdToUse);
    const monthKey = info.invoiceMonthKey;
    const groupKey = `${cardIdToUse}_${monthKey}`;

    if (!groupsMap.has(groupKey)) {
      const isClosed = todayISO > info.closingDate;
      groupsMap.set(groupKey, {
        invoiceKey: groupKey,
        cardId: cardIdToUse,
        cardName,
        invoiceMonthKey: monthKey,
        closingDate: info.closingDate,
        dueDate: info.dueDate,
        isClosed,
        totalAmount: 0,
        paidAmount: 0,
        pendingAmount: 0,
        transactions: [],
      });
    }

    const group = groupsMap.get(groupKey)!;
    group.transactions.push(t);
    group.totalAmount += t.amount;
    if (t.status === 'paid') {
      group.paidAmount += t.amount;
      if (t.paidAt && (!group.paidDate || t.paidAt > group.paidDate)) {
        group.paidDate = t.paidAt;
      }
    } else {
      group.pendingAmount += t.amount;
    }
  });

  // Sort groups chronologically (most recent or upcoming first)
  const sorted = Array.from(groupsMap.values()).sort((a, b) =>
    b.invoiceMonthKey.localeCompare(a.invoiceMonthKey)
  );

  return sorted;
}
