import { Transaction, Category } from '../types';
import { formatCurrency, formatDateBR, formatMonthYear } from './formatters';

export function downloadTransactionsCSV(
  transactions: Transaction[],
  categories: Category[],
  monthKey: string
): void {
  const categoryMap = new Map<string, string>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat.name));

  const headers = [
    'Data',
    'Descrição',
    'Tipo',
    'Categoria',
    'Valor (R$)',
    'Status',
    'Parcelamento',
    'Recorrente',
    'Anotações'
  ];

  const rows = transactions.map((t) => {
    const categoryName = categoryMap.get(t.category) || t.category || 'Outros';
    const typeLabel = t.type === 'income' ? 'Receita' : 'Despesa';
    const statusLabel = t.status === 'paid' ? (t.type === 'income' ? 'Recebido' : 'Pago') : 'Pendente';
    const installmentLabel = t.isInstallment && t.currentInstallment && t.totalInstallments
      ? `${t.currentInstallment}/${t.totalInstallments}`
      : 'Não';
    const recurringLabel = t.isRecurring ? 'Sim' : 'Não';
    const amountFormatted = formatCurrency(t.amount).replace('R$', '').trim();
    const notesClean = (t.notes || '').replace(/"/g, '""');

    return [
      formatDateBR(t.date),
      `"${t.description.replace(/"/g, '""')}"`,
      typeLabel,
      `"${categoryName}"`,
      `"${amountFormatted}"`,
      statusLabel,
      installmentLabel,
      recurringLabel,
      `"${notesClean}"`
    ].join(';');
  });

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Relatorio_Financeiro_${monthKey}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
