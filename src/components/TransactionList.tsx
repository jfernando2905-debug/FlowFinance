import React, { useState } from 'react';
import {
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Repeat,
  Layers,
  MoreVertical,
  Calendar,
  X,
  RotateCcw,
  CalendarDays,
  CreditCard
} from 'lucide-react';
import { Category, FilterOptions, Transaction } from '../types';
import { formatCurrency, formatDateBR, formatDateISO, formatMonthYear } from '../utils/formatters';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  filters: FilterOptions;
  onFilterChange: (newFilters: FilterOptions) => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (transaction: Transaction) => void;
  onToggleStatus: (transactionId: string) => void;
  onOpenNewTransaction: () => void;
  showValues?: boolean;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  filters,
  onFilterChange,
  onEditTransaction,
  onDeleteTransaction,
  onToggleStatus,
  onOpenNewTransaction,
  showValues = true,
}) => {
  const categoryMap = new Map<string, Category>();
  categories.forEach((cat) => categoryMap.set(cat.id, cat));

  const hasCustomDateRange = Boolean(filters.startDate || filters.endDate);

  // Filter logic
  const filteredList = transactions.filter((t) => {
    // Custom date range filter OR default monthly filter
    if (filters.startDate || filters.endDate) {
      if (filters.startDate && t.date < filters.startDate) return false;
      if (filters.endDate && t.date > filters.endDate) return false;
    } else if (filters.monthKey) {
      if (!t.date.startsWith(filters.monthKey)) return false;
    }

    // Search query match
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      const catName = (categoryMap.get(t.category)?.name || '').toLowerCase();
      const matchDesc = t.description.toLowerCase().includes(q);
      const matchCat = catName.includes(q);
      if (!matchDesc && !matchCat) return false;
    }

    // Type filter
    if (filters.type !== 'all' && t.type !== filters.type) {
      return false;
    }

    // Category filter
    if (filters.category !== 'all' && t.category !== filters.category) {
      return false;
    }

    // Status filter
    if (filters.status !== 'all' && t.status !== filters.status) {
      return false;
    }

    return true;
  }).sort((a, b) => b.date.localeCompare(a.date));

  // Totals for filtered list
  const totalIncome = filteredList.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : 0), 0);
  const totalExpenses = filteredList.reduce((acc, t) => acc + (t.type === 'expense' ? t.amount : 0), 0);
  const netBalance = totalIncome - totalExpenses;

  // Preset Handlers
  const handleSetPreset = (preset: 'today' | '7days' | '30days' | 'thisMonth' | 'thisYear') => {
    const today = new Date();
    const todayStr = formatDateISO(today);

    if (preset === 'today') {
      onFilterChange({ ...filters, startDate: todayStr, endDate: todayStr });
    } else if (preset === '7days') {
      const past = new Date();
      past.setDate(today.getDate() - 6);
      onFilterChange({ ...filters, startDate: formatDateISO(past), endDate: todayStr });
    } else if (preset === '30days') {
      const past = new Date();
      past.setDate(today.getDate() - 29);
      onFilterChange({ ...filters, startDate: formatDateISO(past), endDate: todayStr });
    } else if (preset === 'thisMonth') {
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const firstDay = `${year}-${month}-01`;
      const lastDayDate = new Date(year, today.getMonth() + 1, 0);
      const lastDay = formatDateISO(lastDayDate);
      onFilterChange({ ...filters, startDate: firstDay, endDate: lastDay });
    } else if (preset === 'thisYear') {
      const year = today.getFullYear();
      onFilterChange({ ...filters, startDate: `${year}-01-01`, endDate: `${year}-12-31` });
    }
  };

  const handleClearDateRange = () => {
    onFilterChange({ ...filters, startDate: '', endDate: '' });
  };

  return (
    <div className="space-y-4">
      {/* Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#121214] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        {/* Row 1: Search & Type / Category / Status Selectors */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por descrição ou categoria..."
              value={filters.searchQuery}
              onChange={(e) => onFilterChange({ ...filters, searchQuery: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {/* Type Selector */}
            <select
              value={filters.type}
              onChange={(e) => onFilterChange({ ...filters, type: e.target.value as any })}
              className="px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 font-medium focus:outline-none"
            >
              <option value="all">Todos os Tipos</option>
              <option value="expense">Despesas</option>
              <option value="income">Receitas</option>
            </select>

            {/* Category Selector */}
            <select
              value={filters.category}
              onChange={(e) => onFilterChange({ ...filters, category: e.target.value })}
              className="px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 font-medium focus:outline-none"
            >
              <option value="all">Todas as Categorias</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Status Selector */}
            <select
              value={filters.status}
              onChange={(e) => onFilterChange({ ...filters, status: e.target.value as any })}
              className="px-3 py-2 rounded-xl text-xs bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-200 font-medium focus:outline-none"
            >
              <option value="all">Todos os Status</option>
              <option value="paid">Pago / Recebido</option>
              <option value="pending">Pendente</option>
            </select>
          </div>
        </div>

        {/* Row 2: Date Range Picker (Data Inicial e Data Final) */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-semibold shrink-0">
              <CalendarDays className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Período Personalizado:</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Start Date */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">De:</span>
                <input
                  type="date"
                  value={filters.startDate || ''}
                  onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              {/* End Date */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Até:</span>
                <input
                  type="date"
                  value={filters.endDate || ''}
                  onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              {/* Clear button if custom range is active */}
              {hasCustomDateRange && (
                <button
                  onClick={handleClearDateRange}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Voltar ao filtro mensal padrão"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Limpar Datas</span>
                </button>
              )}
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500 font-medium mr-1">Atalhos:</span>
            <button
              onClick={() => handleSetPreset('7days')}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors"
            >
              7 Dias
            </button>
            <button
              onClick={() => handleSetPreset('30days')}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors"
            >
              30 Dias
            </button>
            <button
              onClick={() => handleSetPreset('thisMonth')}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors"
            >
              Este Mês
            </button>
            <button
              onClick={() => handleSetPreset('thisYear')}
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors"
            >
              Este Ano
            </button>
          </div>
        </div>

        {/* Filter Summary Banner */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs bg-slate-100 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800/60">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              {hasCustomDateRange ? (
                <span>
                  Exibindo período de{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {filters.startDate ? formatDateBR(filters.startDate) : 'Início'}
                  </strong>{' '}
                  até{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {filters.endDate ? formatDateBR(filters.endDate) : 'Hoje'}
                  </strong>
                </span>
              ) : (
                <span>
                  Filtro mensal ativo:{' '}
                  <strong className="text-slate-900 dark:text-white">{formatMonthYear(filters.monthKey)}</strong>
                </span>
              )}
            </span>
            <span className="text-slate-500">({filteredList.length} lançamentos)</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="text-emerald-600 dark:text-emerald-400">Receitas: {formatCurrency(totalIncome, showValues)}</span>
            <span className="text-slate-400">|</span>
            <span className="text-rose-600 dark:text-rose-400">Despesas: {formatCurrency(totalExpenses, showValues)}</span>
            <span className="text-slate-400">|</span>
            <span className={netBalance >= 0 ? 'text-indigo-600 dark:text-indigo-300' : 'text-amber-600 dark:text-amber-400'}>
              Saldo: {formatCurrency(netBalance, showValues)}
            </span>
          </div>
        </div>
      </div>

      {/* Transactions Table & Mobile Card View */}
      <div className="bg-white dark:bg-[#121214] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {filteredList.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 flex items-center justify-center mx-auto">
              <Filter className="w-6 h-6" />
            </div>
            <p className="font-semibold text-sm text-slate-900 dark:text-slate-200">
              Nenhum lançamento encontrado
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Tente redefinir os filtros de busca ou crie um novo lançamento.
            </p>
            <button
              onClick={onOpenNewTransaction}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Lançamento</span>
            </button>
          </div>
        ) : (
          <div>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Data</th>
                    <th className="py-3.5 px-4">Descrição</th>
                    <th className="py-3.5 px-4">Categoria</th>
                    <th className="py-3.5 px-4">Tipo</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Valor</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {filteredList.map((item) => {
                    const cat = categoryMap.get(item.category);
                    const isIncome = item.type === 'income';
                    const isPaid = item.status === 'paid';

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        {/* Date */}
                        <td className="py-3.5 px-4 font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {formatDateBR(item.date)}
                        </td>

                        {/* Description */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                            <span>{item.description}</span>
                            {item.subCategory && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-semibold text-[10px]">
                                {item.subCategory}
                              </span>
                            )}
                            {item.creditCardInfo && (
                              <span
                                title={`Fechamento: ${formatDateBR(item.creditCardInfo.closingDate)} | Vencimento: ${formatDateBR(item.creditCardInfo.dueDate)}`}
                                className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 font-bold text-[10px] inline-flex items-center gap-1"
                              >
                                <CreditCard className="w-3 h-3 text-indigo-500" />
                                <span>Fatura {item.creditCardInfo.invoiceMonthKey.substring(5)}/{item.creditCardInfo.invoiceMonthKey.substring(0, 4)}</span>
                              </span>
                            )}
                            {item.isInstallment && (
                              <span
                                title={`Original: ${formatCurrency(item.originalTotalAmount || 0)}`}
                                className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 font-bold text-[10px]"
                              >
                                {item.currentInstallment}/{item.totalInstallments}
                              </span>
                            )}
                            {item.isRecurring && (
                              <span
                                title="Gasto Recorrente Mensal"
                                className="p-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20"
                              >
                                <Repeat className="w-3 h-3" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Category Badge */}
                        <td className="py-3.5 px-4">
                          <span
                            className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white"
                            style={{ backgroundColor: cat ? cat.color : '#64748b' }}
                          >
                            {cat ? cat.name : 'Geral'}
                          </span>
                        </td>

                        {/* Type */}
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold ${
                              isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isIncome ? (
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            ) : (
                              <ArrowDownRight className="w-3.5 h-3.5" />
                            )}
                            {isIncome ? 'Receita' : 'Despesa'}
                          </span>
                        </td>

                        {/* Status Toggle Button */}
                        <td className="py-3.5 px-4 text-center">
                          <button
                            onClick={() => onToggleStatus(item.id)}
                            className={`px-2.5 py-1 rounded-lg border font-semibold inline-flex items-center gap-1 text-[11px] transition-all ${
                              isPaid
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400 hover:bg-emerald-600 hover:text-white'
                            }`}
                          >
                            {isPaid ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isIncome ? 'Recebido' : 'Pago'}</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pendente</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Amount */}
                        <td className="py-3.5 px-4 text-right font-bold text-sm whitespace-nowrap">
                          <span className={isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}>
                            {isIncome ? '+' : '-'} {formatCurrency(item.amount, showValues)}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => onEditTransaction(item)}
                              title="Editar"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteTransaction(item)}
                              title="Excluir"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800/80">
              {filteredList.map((item) => {
                const cat = categoryMap.get(item.category);
                const isIncome = item.type === 'income';
                const isPaid = item.status === 'paid';

                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{item.description}</span>
                          {item.isInstallment && (
                            <span className="px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20 text-[10px] font-bold">
                              {item.currentInstallment}/{item.totalInstallments}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{formatDateBR(item.date)}</span>
                          <span>•</span>
                          <span
                            className="px-2 py-0.5 rounded text-[10px] font-semibold text-white"
                            style={{ backgroundColor: cat ? cat.color : '#64748b' }}
                          >
                            {cat ? cat.name : 'Geral'}
                          </span>
                        </div>
                      </div>

                      <span className={`font-bold text-sm ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                        {isIncome ? '+' : '-'} {formatCurrency(item.amount, showValues)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800/60">
                      <button
                        onClick={() => onToggleStatus(item.id)}
                        className={`px-2.5 py-1 rounded-lg border font-semibold inline-flex items-center gap-1 text-[11px] ${
                          isPaid
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {isPaid ? 'Pago' : 'Pendente'}
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditTransaction(item)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => onDeleteTransaction(item)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
