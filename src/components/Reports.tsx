import React from 'react';
import {
  FileText,
  Download,
  FileSpreadsheet,
  PieChart,
  Calendar,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Printer
} from 'lucide-react';
import { Category, MonthSummary, Transaction } from '../types';
import { formatCurrency, formatMonthYear } from '../utils/formatters';
import { downloadTransactionsCSV } from '../utils/csvGenerator';
import { generateMonthlyPDFReport } from '../utils/pdfGenerator';

interface ReportsProps {
  currentMonthKey: string;
  summary: MonthSummary;
  transactions: Transaction[];
  categories: Category[];
  showValues?: boolean;
}

export const Reports: React.FC<ReportsProps> = ({
  currentMonthKey,
  summary,
  transactions,
  categories,
  showValues = true,
}) => {
  const categoryMap = new Map<string, Category>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat));

  // Category breakdown calculation
  const categoryBreakdown = categories.map((cat) => {
    const catTransactions = transactions.filter((t) => t.category === cat.id);
    const amount = catTransactions.reduce((acc, t) => acc + t.amount, 0);
    const count = catTransactions.length;
    const percentageOfExpense = summary.totalExpenses > 0 && cat.type !== 'income'
      ? (amount / summary.totalExpenses) * 100
      : 0;

    return {
      cat,
      amount,
      count,
      percentageOfExpense,
    };
  }).filter((item) => item.count > 0).sort((a, b) => b.amount - a.amount);

  const handleExportCSV = () => {
    downloadTransactionsCSV(transactions, categories, currentMonthKey);
  };

  const handleExportPDF = () => {
    generateMonthlyPDFReport(transactions, categories, summary, currentMonthKey);
  };

  return (
    <div className="space-y-6">
      {/* Export Header & Action Buttons */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <FileText className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Relatório Mensal - {formatMonthYear(currentMonthKey)}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Exportação oficial de relatórios contábeis em PDF formatado ou planilha CSV.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Receitas</span>
          <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {formatCurrency(summary.totalIncome, showValues)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Despesas</span>
          <div className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-1">
            {formatCurrency(summary.totalExpenses, showValues)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Resultado Líquido</span>
          <div className={`text-lg font-bold mt-1 ${summary.netBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {formatCurrency(summary.netBalance, showValues)}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pendentes A Pagar</span>
          <div className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-1">
            {formatCurrency(summary.pendingExpenses, showValues)}
          </div>
        </div>
      </div>

      {/* Category Expense Analysis Table */}
      <div className="bg-white dark:bg-[#121214] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Análise Consolidada por Categoria
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Categoria</th>
                <th className="py-3 px-4 text-center">Nº Lançamentos</th>
                <th className="py-3 px-4 text-right">% do Total</th>
                <th className="py-3 px-4 text-right">Valor Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
              {categoryBreakdown.map(({ cat, amount, count, percentageOfExpense }) => (
                <tr key={cat.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span>{cat.name}</span>
                  </td>

                  <td className="py-3.5 px-4 text-center font-medium text-slate-500 dark:text-slate-400">
                    {count}
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percentageOfExpense}%`,
                            backgroundColor: cat.color,
                          }}
                        />
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {percentageOfExpense.toFixed(1)}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right font-bold text-slate-900 dark:text-white">
                    {formatCurrency(amount, showValues)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
