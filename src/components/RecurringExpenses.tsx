import React from 'react';
import {
  Repeat,
  Plus,
  Edit2,
  Trash2,
  DollarSign,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { Category, Transaction } from '../types';
import { formatCurrency, formatDateBR } from '../utils/formatters';

interface RecurringExpensesProps {
  transactions: Transaction[];
  categories: Category[];
  onOpenNewTransaction: () => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (transaction: Transaction) => void;
  onToggleStatus: (transactionId: string) => void;
  showValues?: boolean;
}

export const RecurringExpenses: React.FC<RecurringExpensesProps> = ({
  transactions,
  categories,
  onOpenNewTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onToggleStatus,
  showValues = true,
}) => {
  const categoryMap = new Map<string, Category>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat));

  // Filter recurring transactions for current month view
  const recurringList = transactions.filter((t) => t.isRecurring);

  const totalRecurringExpenses = recurringList
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRecurringIncome = recurringList
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner KPI */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-800 text-white shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Repeat className="w-5 h-5 text-indigo-200" />
              <h2 className="text-lg font-bold">Gestão de Gastos e Receitas Recorrentes</h2>
            </div>
            <p className="text-xs text-indigo-100 max-w-xl">
              Lançamentos fixos configurados para repetição automática mensal (aluguel, condomínio, assinaturas, salários fixos).
            </p>
          </div>

          <button
            onClick={onOpenNewTransaction}
            className="px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-xs hover:bg-slate-100 shadow-md active:scale-95 transition-all self-start sm:self-auto shrink-0 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar Recorrente</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/20">
          <div className="p-3 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-between">
            <span className="text-xs text-indigo-100 font-medium">Despesas Fixas Mensais:</span>
            <span className="text-base font-extrabold">{formatCurrency(totalRecurringExpenses, showValues)}</span>
          </div>

          <div className="p-3 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-between">
            <span className="text-xs text-indigo-100 font-medium">Receitas Fixas Mensais:</span>
            <span className="text-base font-extrabold">{formatCurrency(totalRecurringIncome, showValues)}</span>
          </div>
        </div>
      </div>

      {/* Recurring Items List */}
      <div className="bg-white dark:bg-[#121214] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">
            Lançamentos Recorrentes do Mês ({recurringList.length})
          </h3>
        </div>

        {recurringList.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <Repeat className="w-6 h-6" />
            </div>
            <p className="font-semibold text-sm text-slate-900 dark:text-slate-200">
              Nenhum gasto recorrente cadastrado
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Crie lançamentos fixos de aluguel, luz, internet ou assinaturas para controlar o orçamento fixo mensal.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
            {recurringList.map((item) => {
              const cat = categoryMap.get(item.category);
              const isIncome = item.type === 'income';
              const isPaid = item.status === 'paid';

              return (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 font-bold"
                      style={{ backgroundColor: cat ? cat.color : '#6366f1' }}
                    >
                      <Repeat className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                        <span>{item.description}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold border border-indigo-500/20">
                          Fixa Mensal
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span>{cat ? cat.name : 'Geral'}</span>
                        <span>•</span>
                        <span>Vencimento dia {item.date.split('-')[2]}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-right">
                      <div className={`font-bold text-sm ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                        {formatCurrency(item.amount, showValues)}
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleStatus(item.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
                        isPaid
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400 hover:bg-emerald-600 hover:text-white'
                      }`}
                    >
                      {isPaid ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      <span>{isPaid ? (isIncome ? 'Recebido' : 'Pago') : 'Pendente'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditTransaction(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteTransaction(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
