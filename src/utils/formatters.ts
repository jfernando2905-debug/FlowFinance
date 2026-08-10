/**
 * Formats a number as Brazilian Real (BRL) currency string
 * Example: 1250.5 -> R$ 1.250,50
 */
export function formatCurrency(value: number, showValues: boolean = true): string {
  if (showValues === false) return 'R$ •••••';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value || 0);
}

/**
 * Format date string (YYYY-MM-DD) to Brazilian formatted date (DD/MM/YYYY)
 */
export function formatDateBR(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  if (!year || !month || !day) return dateString;
  return `${day}/${month}/${year}`;
}

/**
 * Format date string (YYYY-MM-DD) to short day/month (e.g., 15/08)
 */
export function formatDateShort(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}/${month}`;
}

/**
 * Format YYYY-MM into human month name in Portuguese (e.g., "Agosto de 2026")
 */
export function formatMonthYear(monthKey: string): string {
  if (!monthKey || !monthKey.includes('-')) return monthKey;
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIndex = parseInt(monthStr, 10) - 1;
  const year = parseInt(yearStr, 10);

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  if (monthIndex < 0 || monthIndex > 11) return monthKey;
  return `${months[monthIndex]} de ${year}`;
}

/**
 * Format YYYY-MM into short month string (e.g., "Ago 2026")
 */
export function formatMonthYearShort(monthKey: string): string {
  if (!monthKey || !monthKey.includes('-')) return monthKey;
  const [yearStr, monthStr] = monthKey.split('-');
  const monthIndex = parseInt(monthStr, 10) - 1;
  const year = parseInt(yearStr, 10);

  const monthsShort = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
  ];

  if (monthIndex < 0 || monthIndex > 11) return monthKey;
  return `${monthsShort[monthIndex]} ${year}`;
}

/**
 * Get current month key in YYYY-MM format
 */
export function getCurrentMonthKey(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Format date to YYYY-MM-DD
 */
export function formatDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get month key from a YYYY-MM-DD date string
 */
export function getMonthKeyFromDate(dateString: string): string {
  if (!dateString) return getCurrentMonthKey();
  return dateString.substring(0, 7);
}

/**
 * Returns list of last 12 month keys starting from current or specified month
 */
export function getRecentMonthKeys(count: number = 6, currentMonthKey?: string): string[] {
  const baseKey = currentMonthKey || getCurrentMonthKey();
  const [yearStr, monthStr] = baseKey.split('-');
  let year = parseInt(yearStr, 10);
  let month = parseInt(monthStr, 10);

  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    let targetMonth = month - i;
    let targetYear = year;
    while (targetMonth <= 0) {
      targetMonth += 12;
      targetYear -= 1;
    }
    const mStr = String(targetMonth).padStart(2, '0');
    result.push(`${targetYear}-${mStr}`);
  }
  return result;
}

/**
 * Calculate difference in days between target YYYY-MM-DD and today
 */
export function getDaysRemaining(targetDateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = targetDateStr.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Calculate subsequent dates for installments given a start date (YYYY-MM-DD)
 */
export function generateInstallmentDates(startDateStr: string, count: number): string[] {
  const [yearStr, monthStr, dayStr] = startDateStr.split('-');
  let year = parseInt(yearStr, 10);
  let month = parseInt(monthStr, 10) - 1; // 0-based
  const day = parseInt(dayStr, 10);

  const dates: string[] = [];

  for (let i = 0; i < count; i++) {
    const currentMonth = month + i;
    const targetYear = year + Math.floor(currentMonth / 12);
    const targetMonth = currentMonth % 12;

    // Handle days exceeding month length (e.g. Feb 30th)
    const lastDayOfMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
    const targetDay = Math.min(day, lastDayOfMonth);

    const mFormatted = String(targetMonth + 1).padStart(2, '0');
    const dFormatted = String(targetDay).padStart(2, '0');
    dates.push(`${targetYear}-${mFormatted}-${dFormatted}`);
  }

  return dates;
}
